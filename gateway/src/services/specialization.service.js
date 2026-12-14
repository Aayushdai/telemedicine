import specializationClient from '../grpc/clients/specialization.client.js';
import { callGrpc } from '../utils/callGrpc.js';

export const getSpecializations = (data) =>
  callGrpc(specializationClient, 'getSpecializations', data);

export const addSpecialization = (data) =>
  callGrpc(specializationClient, 'addSpecialization', data);

export const updateSpecialization = (data) =>
  callGrpc(specializationClient, 'updateSpecialization', data);

export const deleteSpecialization = (data) =>
  callGrpc(specializationClient, 'deleteSpecialization', data);
