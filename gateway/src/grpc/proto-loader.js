import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';

export const loadProto = (protoPath) => {
  const packageDefinition = protoLoader.loadSync(protoPath, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });

  return grpc.loadPackageDefinition(packageDefinition);
};
