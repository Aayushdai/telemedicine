import { randomUUID } from 'node:crypto';
import { Op, QueryTypes } from 'sequelize';
import { AppError } from '../../../../shared/utils/AppError.js';
import sequelize from '../../../../shared/config/database.js';
import Payment from '../models/Payment.js';
import notificationClient from '../grpc/clients/notification.client.js';

const sendNotification = (request) =>
  new Promise((resolve, reject) => {
    notificationClient.createNotification(request, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });

const ACTIVE_PAYMENT_STATUSES = ['INITIATED', 'PENDING'];
const KHALTI_STATUS_MAP = new Map([
  ['completed', 'COMPLETED'],
  ['pending', 'PENDING'],
  ['initiated', 'INITIATED'],
  ['refunded', 'REFUNDED'],
  ['expired', 'EXPIRED'],
  ['user canceled', 'CANCELLED'],
  ['canceled', 'CANCELLED'],
  ['cancelled', 'CANCELLED'],
  ['failed', 'FAILED'],
]);

const getPaymentConfig = () => {
  const { KHALTI_SECRET_KEY, KHALTI_API_BASE_URL, KHALTI_WEBSITE_URL, KHALTI_RETURN_URL } =
    process.env;

  if (!KHALTI_SECRET_KEY || !KHALTI_API_BASE_URL || !KHALTI_WEBSITE_URL || !KHALTI_RETURN_URL) {
    throw new AppError(13, 'Khalti payment configuration is incomplete');
  }

  return {
    secretKey: KHALTI_SECRET_KEY,
    apiBaseUrl: KHALTI_API_BASE_URL.replace(/\/+$/, ''),
    websiteUrl: KHALTI_WEBSITE_URL,
    returnUrl: KHALTI_RETURN_URL,
  };
};

const getAppointmentPaymentDetails = async (appointmentId, userId) => {
  const rows = await sequelize.query(
    `SELECT a.id AS appointment_id, a.patient_id, a.doctor_id, a.package_id,
            a.status AS appointment_status, a.hold_expires_at,
            p.title AS package_title, p.consultation_fee,
            u.id AS user_id, u.first_name, u.last_name, u.email, u.phone_number
       FROM appointments a
       JOIN doctor_packages p ON p.id = a.package_id
       JOIN patient_profiles pp ON pp.id = a.patient_id
       JOIN users u ON u.id = pp.user_id
      WHERE a.id = :appointmentId AND u.id = :userId`,
    {
      replacements: { appointmentId, userId },
      type: QueryTypes.SELECT,
    },
  );
  return rows[0] ?? null;
};

const getAppointmentUserIds = async (appointmentId) => {
  const [appointment] = await sequelize.query(
    `SELECT
       pp.user_id AS patient_user_id,
       dp.user_id AS doctor_user_id
     FROM appointments a
     JOIN patient_profiles pp ON pp.id = a.patient_id
     JOIN doctor_profiles dp ON dp.id = a.doctor_id
     WHERE a.id = :appointmentId`,
    {
      replacements: { appointmentId },
      type: QueryTypes.SELECT,
    },
  );

  return appointment ?? null;
};

const toPaymentDTO = (payment) => {
  const value = payment.toJSON ? payment.toJSON() : payment;
  return {
    id: value.id,
    appointment_id: value.appointment_id,
    patient_id: value.patient_id,
    doctor_id: value.doctor_id,
    package_id: value.package_id,
    provider: value.provider,
    purchase_order_id: value.purchase_order_id,
    pidx: value.pidx,
    transaction_id: value.transaction_id,
    amount: Number(value.amount) / 100,
    amount_paisa: Number(value.amount),
    currency: value.currency,
    status: value.status,
    payment_url: value.payment_url,
    expires_at: value.expires_at,
    paid_at: value.paid_at,
  };
};

// const toPaymentHistoryDTO = (payment) => {
//   const value = payment.toJSON ? payment.toJSON() : payment;
//   return {
//     id: value.id,
//     appointment_id: value.appointment_id,
//     patient_id: value.patient_id,
//     doctor_id: value.doctor_id,
//     package_id: value.package_id,
//     provider: value.provider,
//     transaction_id: value.transaction_id,
//     amount: Number(value.amount) / 100,
//     amount_paisa: Number(value.amount),
//     currency: value.currency,
//     status: value.status,
//     expires_at: value.expires_at,
//     paid_at: value.paid_at,
//     created_at: value.createdAt,
//     updated_at: value.updatedAt,
//   };
// };

const setAppointmentCancelled = async (appointmentId, reason, transaction) => {
  await sequelize.query(
    `UPDATE appointments
        SET status = 'CANCELLED', cancellation_reason = :reason, hold_expires_at = NULL
      WHERE id = :appointmentId AND status = 'PENDING'`,
    {
      replacements: { appointmentId, reason },
      type: QueryTypes.UPDATE,
      transaction,
    },
  );
};

const createKhaltiPayment = async (payload, config) => {
  let response;
  try {
    response = await fetch(`${config.apiBaseUrl}/epayment/initiate/`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${config.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    throw new AppError(13, `Khalti payment initialization request failed: ${error.message}`);
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new AppError(13, 'Khalti returned an invalid payment initialization response');
  }

  if (!response.ok) {
    const detail = body?.detail || body?.error_key || 'Khalti rejected the payment request';
    throw new AppError(13, `Khalti payment initialization failed: ${detail}`);
  }

  if (!body.pidx || !body.payment_url) {
    throw new AppError(13, 'Khalti response did not include a payment identifier and URL');
  }
  return body;
};

export const initializePayment = async ({ appointment_id: appointmentId, user_id: userId }) => {
  const appointment = await getAppointmentPaymentDetails(appointmentId, userId);
  if (!appointment) {
    throw new AppError(5, 'Appointment not found for this user');
  }
  if (appointment.appointment_status !== 'PENDING') {
    throw new AppError(9, 'Only pending appointments can be paid');
  }

  const expiresAt = new Date(appointment.hold_expires_at);
  if (!appointment.hold_expires_at || expiresAt <= new Date()) {
    await setAppointmentCancelled(appointmentId, 'Payment hold expired', null);
    throw new AppError(9, 'The appointment slot hold has expired; please book another slot');
  }

  const existingPayment = await Payment.findOne({ where: { appointment_id: appointmentId } });
  if (existingPayment) {
    if (ACTIVE_PAYMENT_STATUSES.includes(existingPayment.status) && existingPayment.payment_url) {
      return toPaymentDTO(existingPayment);
    }
    throw new AppError(9, 'This appointment payment can no longer be initialized');
  }

  let config;
  let amount;
  try {
    config = getPaymentConfig();
    amount = Math.round(Number(appointment.consultation_fee) * 100);
    if (!Number.isSafeInteger(amount) || amount <= 1000) {
      throw new AppError(3, 'Khalti requires the consultation amount to be greater than NPR 10');
    }
  } catch (error) {
    await setAppointmentCancelled(appointmentId, 'Payment could not be initialized', null);
    throw error;
  }

  const purchaseOrderId = `APPT-${appointmentId}-${randomUUID()}`;
  let payment;
  try {
    payment = await Payment.create({
      appointment_id: appointmentId,
      patient_id: appointment.patient_id,
      doctor_id: appointment.doctor_id,
      package_id: appointment.package_id,
      purchase_order_id: purchaseOrderId,
      amount,
      expires_at: expiresAt,
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      const concurrentPayment = await Payment.findOne({ where: { appointment_id: appointmentId } });
      if (
        concurrentPayment &&
        ACTIVE_PAYMENT_STATUSES.includes(concurrentPayment.status) &&
        concurrentPayment.payment_url
      ) {
        return toPaymentDTO(concurrentPayment);
      }
      if (concurrentPayment && ACTIVE_PAYMENT_STATUSES.includes(concurrentPayment.status)) {
        throw new AppError(9, 'Payment initialization is already in progress for this appointment');
      }
    }
    await setAppointmentCancelled(appointmentId, 'Payment record could not be created', null);
    throw error;
  }

  try {
    const response = await createKhaltiPayment(
      {
        return_url: config.returnUrl,
        website_url: config.websiteUrl,
        amount,
        purchase_order_id: purchaseOrderId,
        purchase_order_name: appointment.package_title,
        customer_info: {
          name: `${appointment.first_name} ${appointment.last_name}`.trim(),
          email: appointment.email,
          ...(appointment.phone_number && { phone: appointment.phone_number }),
        },
        product_details: [
          {
            identity: String(appointment.package_id),
            name: appointment.package_title,
            total_price: amount,
            quantity: 1,
            unit_price: amount,
          },
        ],
      },
      config,
    );

    if (expiresAt <= new Date()) {
      throw new AppError(9, 'The appointment slot hold expired during payment initialization');
    }

    await payment.update({
      pidx: response.pidx,
      payment_url: response.payment_url,
      gateway_response: response,
    });
  } catch (error) {
    await sequelize.transaction(async (transaction) => {
      await payment.update(
        {
          status: 'FAILED',
          gateway_response: { error: error.message },
        },
        { transaction },
      );
      await setAppointmentCancelled(appointmentId, 'Payment initialization failed', transaction);
    });
    throw error;
  }

  return toPaymentDTO(await payment.reload());
};

const updatePaymentFromLookup = async (paymentId, lookupResponse) =>
  sequelize.transaction(async (transaction) => {
    const payment = await Payment.findByPk(paymentId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!payment) {
      throw new AppError(5, 'Payment not found');
    }
    if (payment.status === 'COMPLETED') {
      const [appointments] = await sequelize.query(
        'SELECT status FROM appointments WHERE id = :appointmentId',
        {
          replacements: { appointmentId: payment.appointment_id },
          type: QueryTypes.SELECT,
          transaction,
        },
      );
      return {
        ...toPaymentDTO(payment),
        appointment_status: appointments?.status ?? '',
        appointment_just_confirmed: false,
      };
    }

    const normalizedStatus = String(lookupResponse.status || '').toLowerCase();
    const status = KHALTI_STATUS_MAP.get(normalizedStatus);
    if (!status) {
      throw new AppError(
        13,
        `Khalti returned an unsupported payment status: ${lookupResponse.status}`,
      );
    }

    const update = {
      status,
      transaction_id: lookupResponse.transaction_id || null,
      gateway_response: lookupResponse,
    };
    if (status === 'COMPLETED') {
      update.paid_at = new Date();
    }
    await payment.update(update, { transaction });
    let appointmentJustConfirmed = false;
    if (status === 'COMPLETED') {
      const [appointment] = await sequelize.query(
        `SELECT id, status, hold_expires_at
            FROM appointments
            WHERE id = :appointmentId
            FOR UPDATE`,
        {
          replacements: {
            appointmentId: payment.appointment_id,
          },
          type: QueryTypes.SELECT,
          transaction,
        },
      );

      if (!appointment) {
        throw new AppError(5, 'Appointment not found');
      }

      const now = new Date();

      const isExpired = new Date(appointment.hold_expires_at) <= now;

      if (appointment.status === 'PENDING') {
        if (isExpired) {
          await sequelize.query(
            `UPDATE appointments
       SET status = 'CANCELLED',
           cancellation_reason = 'Payment completed after the appointment hold expired',
           hold_expires_at = NULL
       WHERE id = :appointmentId
         AND status = 'PENDING'`,
            {
              replacements: { appointmentId: payment.appointment_id },
              type: QueryTypes.UPDATE,
              transaction,
            },
          );
        } else {
          await sequelize.query(
            `UPDATE appointments
       SET status = 'CONFIRMED',
           hold_expires_at = NULL
       WHERE id = :appointmentId
         AND status = 'PENDING'`,
            {
              replacements: { appointmentId: payment.appointment_id },
              type: QueryTypes.UPDATE,
              transaction,
            },
          );
          appointmentJustConfirmed = true;
        }
      }
    } else if (['FAILED', 'CANCELLED', 'EXPIRED'].includes(status)) {
      await setAppointmentCancelled(
        payment.appointment_id,
        `Payment ${status.toLowerCase()}`,
        transaction,
      );
    }

    const [appointments] = await sequelize.query(
      'SELECT status FROM appointments WHERE id = :appointmentId',
      {
        replacements: { appointmentId: payment.appointment_id },
        type: QueryTypes.SELECT,
        transaction,
      },
    );
    return {
      ...toPaymentDTO(payment),
      appointment_status: appointments?.status ?? '',
      appointment_just_confirmed: appointmentJustConfirmed,
    };
  });

export const verifyPayment = async (pidx) => {
  if (!pidx) {
    throw new AppError(3, 'Khalti payment identifier (pidx) is required');
  }
  const payment = await Payment.findOne({ where: { pidx: pidx } });
  if (!payment) {
    throw new AppError(5, 'Payment not found');
  }

  if (payment.status === 'COMPLETED') {
    const [appointment] = await sequelize.query(
      'SELECT status FROM appointments WHERE id = :appointmentId',
      {
        replacements: { appointmentId: payment.appointment_id },
        type: QueryTypes.SELECT,
      },
    );
    return { ...toPaymentDTO(payment), appointment_status: appointment?.status ?? '' };
  }

  const config = getPaymentConfig();
  let response;
  try {
    response = await fetch(`${config.apiBaseUrl}/epayment/lookup/`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${config.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pidx }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    throw new AppError(13, `Khalti payment verification request failed: ${error.message}`);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new AppError(13, 'Khalti returned an invalid payment verification response');
  }
  if (!response.ok) {
    throw new AppError(13, result?.detail || 'Khalti payment verification failed');
  }
  if (result.pidx !== payment.pidx || Number(result.total_amount) !== payment.amount) {
    throw new AppError(13, 'Khalti payment details do not match the stored transaction');
  }

  const verifiedPayment = await updatePaymentFromLookup(payment.id, result);

  if (
    verifiedPayment.appointment_just_confirmed &&
    verifiedPayment.appointment_status === 'CONFIRMED'
  ) {
    try {
      const recipients = await getAppointmentUserIds(verifiedPayment.appointment_id);
      if (recipients) {
        await Promise.all([
          sendNotification({
            user_id: Number(recipients.patient_user_id),
            type: 'APPOINTMENT_CONFIRMED',
            title: 'Appointment Confirmed',
            body: 'Your appointment has been confirmed after successful payment.',
            data: JSON.stringify({
              appoitment_id: verifiedPayment.appointment_id,
            }),
          }),
          sendNotification({
            user_id: Number(recipients.doctor_user_id),
            type: 'NEW_APPOINTMENT_CONFIRMED',
            title: 'New Appointment',
            body: 'A patient has booked an appointment with you',
            data: JSON.stringify({
              appoitment_id: verifiedPayment.appointment_id,
            }),
          }),
        ]);
      }
    } catch (error) {
      // console.error('Error sending appointment confirmation notifications:', error.message);
    }
  }
  // const { appointment_just_confirmed, ...paymentDTO } = verifiedPayment;
  // return paymentResponse;
};

export const getPaymentHistory = async ({
  user_id: userId,
  role,
  status,
  from_date: fromDate,
  to_date: toDate,
  limit = 20,
  offset = 0,
}) => {
  const where = {};

  // 1. Filter payment history according to user role.
  if (role === 'PATIENT') {
    const [profile] = await sequelize.query(
      `SELECT id
       FROM patient_profiles
       WHERE user_id = :userId`,
      {
        replacements: { userId },
        type: QueryTypes.SELECT,
      },
    );

    if (!profile) {
      throw new AppError(5, 'Patient profile not found');
    }

    where.patient_id = profile.id;
  } else if (role === 'DOCTOR') {
    const [profile] = await sequelize.query(
      `SELECT id
       FROM doctor_profiles
       WHERE user_id = :userId`,
      {
        replacements: { userId },
        type: QueryTypes.SELECT,
      },
    );

    if (!profile) {
      throw new AppError(5, 'Doctor profile not found');
    }

    where.doctor_id = profile.id;
  } else if (role !== 'ADMIN') {
    throw new AppError(7, 'This role cannot view payment history');
  }

  // 2. Filter by payment status.
  if (status && status !== 'ALL') {
    const allowedStatuses = [
      'INITIATED',
      'PENDING',
      'COMPLETED',
      'FAILED',
      'CANCELLED',
      'EXPIRED',
      'REFUNDED',
    ];

    if (!allowedStatuses.includes(status)) {
      throw new AppError(3, 'Invalid payment status filter');
    }

    where.status = status;
  }

  // 3. Filter by payment creation date.
  if (fromDate || toDate) {
    where.created_at = {};

    if (fromDate) {
      where.created_at[Op.gte] = new Date(`${fromDate}T00:00:00.000Z`);
    }

    if (toDate) {
      where.created_at[Op.lte] = new Date(`${toDate}T23:59:59.999Z`);
    }
  }

  // 4. Retrieve payment records with pagination.
  const { count, rows } = await Payment.findAndCountAll({
    where,
    attributes: ['id'],
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  const payments = [];

  // 5. Retrieve additional payment and appointment details.
  if (rows.length) {
    const details = await sequelize.query(
      `SELECT
         pay.id AS payment_id,
         package.title AS package_name,
         CONCAT(patient.first_name, ' ', patient.last_name) AS paid_by,
         pay.amount,
         pay.currency,
         pay.transaction_id,
         pay.status AS payment_status,
         a.status AS appointment_status,
         a.appointment_date,
         a.start_time,
         a.end_time
       FROM payments pay
       JOIN appointments a
         ON a.id = pay.appointment_id
       JOIN doctor_packages package
         ON package.id = pay.package_id
       JOIN patient_profiles patient_profile
         ON patient_profile.id = pay.patient_id
       JOIN users patient
         ON patient.id = patient_profile.user_id
       WHERE pay.id IN (:paymentIds)
       ORDER BY pay.created_at DESC`,
      {
        replacements: {
          paymentIds: rows.map((payment) => payment.id),
        },
        type: QueryTypes.SELECT,
      },
    );

    // 6. Format the response.
    for (const detail of details) {
      payments.push({
        package_name: detail.package_name,
        paid_by: detail.paid_by,
        amount: detail.amount,
        currency: detail.currency,
        transaction_id: detail.transaction_id,
        payment_status: detail.payment_status,
        appointment_status: detail.appointment_status,
        appointment_date: detail.appointment_date,
        start_time: detail.start_time,
        end_time: detail.end_time,
      });
    }
  }

  // 7. Return payment history and pagination.
  return {
    payments,
    pagination: {
      total: count,
      limit,
      offset,
      hasNextPage: offset + rows.length < count,
    },
  };
};

export const expireStalePayments = async () => {
  const now = new Date();

  const expiredIds = await Payment.findAll({
    attributes: ['id'],
    where: {
      status: { [Op.in]: ACTIVE_PAYMENT_STATUSES },
      expires_at: { [Op.lte]: now },
    },
  });

  for (const { id } of expiredIds) {
    await sequelize.transaction(async (transaction) => {
      const payment = await Payment.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (
        !payment ||
        !ACTIVE_PAYMENT_STATUSES.includes(payment.status) ||
        payment.expires_at > now
      ) {
        return;
      }

      await payment.update({ status: 'EXPIRED' }, { transaction });

      await setAppointmentCancelled(payment.appointment_id, 'Payment hold expired', transaction);
    });
  }
};
