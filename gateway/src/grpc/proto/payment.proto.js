import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../../../shared/grpc/proto-loader.js';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const protoPath = path.resolve(currentDir, '../../../../shared/proto/payment.proto');

export default loadProto(protoPath).Payment;
