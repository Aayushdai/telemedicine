import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../proto-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(__dirname, '../../../../../proto/doctor.proto');

const doctorProto = loadProto(PROTO_PATH);

export default doctorProto.Doctor;
