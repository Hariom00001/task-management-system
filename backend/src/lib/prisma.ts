import { PrismaClient } from '@prisma/client';
import { config } from '../config';

// Shared Prisma client singleton for the entire backend
const prisma = new PrismaClient({
  datasourceUrl: config.databaseUrl,
});

export default prisma;
