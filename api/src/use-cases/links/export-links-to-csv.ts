import { v4 as uuidv4 } from "uuid";
import { stringify } from "csv-stringify/sync";
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { db } from "../../db/index.js";
import { links } from "../../db/schema.js";
import { env } from "../../config/env.js";
import { buildShortUrl } from "./build-short-url.js";

export async function exportLinksToCsvUseCase() {
  if (
    !env.CLOUDFLARE_ACCOUNT_ID ||
    !env.CLOUDFLARE_BUCKET ||
    !env.CLOUDFLARE_ACCESS_KEY_ID ||
    !env.CLOUDFLARE_SECRET_ACCESS_KEY
  ) {
    return { ok: false, reason: "not_configured", message: "Exportação CSV não configurada." };
  }

  const items = await db
    .select({
      originalUrl: links.originalUrl,
      shortCode: links.shortCode,
      accessCount: links.accessCount,
      createdAt: links.createdAt
    })
    .from(links);

  const rows = items.map((item) => ({
    original_url: item.originalUrl,
    short_url: buildShortUrl(item.shortCode),
    access_count: item.accessCount,
    created_at: item.createdAt.toISOString()
  }));

  const csv = stringify(rows, {
    header: true,
    columns: ["original_url", "short_url", "access_count", "created_at"]
  });

  const key = `links-${uuidv4()}.csv`;
  const endpoint = `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`;
  const client = new S3Client({
    region: "auto",
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: env.CLOUDFLARE_ACCESS_KEY_ID,
      secretAccessKey: env.CLOUDFLARE_SECRET_ACCESS_KEY
    }
  });

  await client.send(
    new PutObjectCommand({
      Bucket: env.CLOUDFLARE_BUCKET,
      Key: key,
      Body: csv,
      ContentType: "text/csv"
    })
  );

  let url: string;
  if (env.CLOUDFLARE_PUBLIC_URL) {
    url = `${env.CLOUDFLARE_PUBLIC_URL.replace(/\/+$/, "")}/${key}`;
  } else {
    url = await getSignedUrl(
      client,
      new GetObjectCommand({ Bucket: env.CLOUDFLARE_BUCKET, Key: key }),
      { expiresIn: env.CSV_PRESIGN_EXPIRES }
    );
  }

  return { ok: true, data: { url, key } };
}

