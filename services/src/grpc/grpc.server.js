import grpc from '@grpc/grpc-js';
import doctorProto from './handlers/doctor/doctor.proto.js';
import { createDoctor } from './handlers/doctor/doctor.grpc.js';

const grpcServer = new grpc.Server();

grpcServer.addService(doctorProto.DoctorService.service, {
  createDoctorProfile: createDoctor,
});

const startGrpcServer = () => {
  const GRPC_HOST = process.env.GRPC_HOST;
  const GRPC_PORT = process.env.GRPC_PORT;
  console.log(GRPC_PORT);

  grpcServer.bindAsync(
    `${GRPC_HOST}:${GRPC_PORT}`,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.log('Failed to start grpc server:', error);
        process.exit(1);
      }
      console.log(`grpc Server Running on Port: ${port}`);
    },
  );
};

export { grpcServer, startGrpcServer };
