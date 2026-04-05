import jwt from 'jsonwebtoken';
import { config } from '../config';

export const generateAccessToken = (userId: number): string => {
  const options: jwt.SignOptions = {
    expiresIn: config.jwtAccessExpiresIn as any,
  };
  return jwt.sign({ id: userId }, config.jwtSecret, options);
};

export const generateRefreshToken = (userId: number): string => {
  const options: jwt.SignOptions = {
    expiresIn: config.jwtRefreshExpiresIn as any,
  };
  return jwt.sign({ id: userId }, config.jwtRefreshSecret, options);
};

export const verifyAccessToken = (token: string): any => {
  return jwt.verify(token, config.jwtSecret);
};

export const verifyRefreshToken = (token: string): any => {
  return jwt.verify(token, config.jwtRefreshSecret);
};
