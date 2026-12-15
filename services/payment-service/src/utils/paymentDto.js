export const toIsoString = (value) => (value ? new Date(value).toISOString() : '');

export const toPaymentDTO = (payment, appointmentStatus = '') => {
  const value = payment.toJSON ? payment.toJSON() : payment;
  return {
    id: value.id,
    appointment_id: value.appointment_id,
    patient_id: value.patient_id,
    doctor_id: value.doctor_id,
    package_id: value.package_id,
    provider: value.provider || 'KHALTI',
    purchase_order_id: value.purchase_order_id || '',
    pidx: value.pidx || '',
    transaction_id: value.transaction_id || '',
    amount: Number(value.amount) / 100,
    amount_paisa: Number(value.amount),
    currency: value.currency || 'NPR',
    status: value.status,
    payment_url: value.payment_url || '',
    expires_at: toIsoString(value.expires_at),
    paid_at: toIsoString(value.paid_at),
    appointment_status: appointmentStatus,
  };
};

export const toPaymentHistoryItemDTO = (payment, { appointment, pkg, patientUser } = {}) => ({
  package_name: pkg?.title || '',
  paid_by: patientUser
    ? `${patientUser.first_name || ''} ${patientUser.last_name || ''}`.trim()
    : '',
  amount: Number(payment.amount),
  currency: payment.currency || 'NPR',
  transaction_id: payment.transaction_id || '',
  payment_status: payment.status,
  appointment_status: appointment?.status || '',
  appointment_date: appointment?.appointment_date || '',
  start_time: appointment?.start_time || '',
  end_time: appointment?.end_time || '',
});
