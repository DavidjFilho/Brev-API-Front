import { env } from "../../config/env.js";

export function buildShortUrl(code: string) {
  const base = env.BASE_URL.replace(/\/+$/, "");
  return `${base}/${code}`;
}

