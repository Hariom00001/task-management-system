import jwt from 'jsonwebtoken';

export interface Config {
  port: number;
  databaseUrl: string;
  jwtSecret: jwt.Secret;
  jwtRefreshSecret: jwt.Secret;
  jwtAccessExpiresIn: string;
  jwtRefreshExpiresIn: string;
  corsOrigins: string[];
  bcryptRounds: number;
}

export const config: Config = {
  // Server configuration
  port: Number(process.env.PORT) || 3000,

  // Database configuration
  databaseUrl: (process.env.DATABASE_URL || '') as string,

  // JWT configuration
  jwtSecret: (process.env.JWT_SECRET || 'fallback_secret') as jwt.Secret,
  jwtRefreshSecret: (process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret') as jwt.Secret,
  jwtAccessExpiresIn: '15m',
  jwtRefreshExpiresIn: '7d',

  // CORS configuration
  corsOrigins: ['http://localhost:3001', 'http://localhost:3000'],

  // Other configurations can be added here
  bcryptRounds: 10,
};