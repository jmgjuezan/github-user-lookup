import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  WEB_ORIGIN: z.string().url().default('http://localhost:3000'),
  GITHUB_TOKEN: z.string().optional().default(''),
  GITHUB_API_VERSION: z.string().default('2026-03-10'),
});

export const env = envSchema.parse(process.env);
