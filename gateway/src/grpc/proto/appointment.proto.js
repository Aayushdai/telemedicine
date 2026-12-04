import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../../../shared/grpc/proto-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(__dirname, '../../../../shared/proto/appointment.proto');

const appointmentProto = loadProto(PROTO_PATH);

export default appointmentProto.Appointment;
