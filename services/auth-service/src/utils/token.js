import jwt from 'jsonwebtoken';

const generateToken = (payload, secret, options) => jwt.sign(payload, secret, options);

export default generateToken;
