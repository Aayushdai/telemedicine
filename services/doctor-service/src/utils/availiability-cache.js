import redisClient from '../config/redis.js';

export const invalidateAvailibilityCache = async (doctorPackageId) => {
  const pattern = `availability:package:${doctorPackageId}:*`;

  const keys = await redisClient.keys(pattern);

  if (keys.length > 0) {
    await redisClient.del(keys);
  }
};

export const invalidatePackageCache = async () => {
  const pattern = `approved_packages:*`;

  const keys = await redisClient.keys(pattern);

  if (keys.length > 0) {
    await redisClient.del(keys);
  }
};
