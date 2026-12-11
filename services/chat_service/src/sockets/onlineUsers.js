const userSockets = new Map();

export const addUserSocket = (userId, socketId) => {
  const id = Number(userId);
  if (!Number.isInteger(id) || id <= 0 || !socketId) return;

  let sockets = userSockets.get(id);
  if (!sockets) {
    sockets = new Set();
    userSockets.set(id, sockets);
  }
  sockets.add(socketId);
};

export const removeUserSocket = (userId, socketId) => {
  const id = Number(userId);
  const sockets = userSockets.get(id);
  if (!sockets) return;

  sockets.delete(socketId);
  if (sockets.size === 0) {
    userSockets.delete(id);
  }
};

export const isUserOnline = (userId) => {
  const sockets = userSockets.get(Number(userId));
  return Boolean(sockets && sockets.size > 0);
};

export const getUserSocketIds = (userId) => {
  const sockets = userSockets.get(Number(userId));
  return sockets ? Array.from(sockets) : [];
};

export const clearOnlineUsers = () => {
  userSockets.clear();
};
