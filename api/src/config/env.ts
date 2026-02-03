import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.string().optional(),
  APP_PORT: z.coerce.number().default(3333),
  BASE_URL: z.string().url(),
  DATABASE_URL: z.string().min(1),
  CSV_BUCKET: z.string().optional(),
  CSV_REGION: z.string().optional(),
  CSV_BASE_URL: z.string().url().optional(),
  CSV_PRESIGN_EXPIRES: z.coerce.number().default(900),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_ACCESS_KEY_ID: z.string().optional(),
  CLOUDFLARE_SECRET_ACCESS_KEY: z.string().optional(),
  CLOUDFLARE_BUCKET: z.string().optional(),
  CLOUDFLARE_PUBLIC_URL: z.string().url().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error("Variáveis de ambiente inválidas:", parsed.error.format());
  throw new Error("Configuração inválida.");
}

export const env = parsed.data;

