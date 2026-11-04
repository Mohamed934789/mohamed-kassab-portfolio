/** Server-only deployment origin; no invented public URL or preview canonical. */
const configuredOrigin = process.env.SITE_URL;
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const candidate = configuredOrigin || (productionHost ? `https://${productionHost}` : undefined);

function resolveOrigin(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('SITE_URL must be an HTTP(S) origin without credentials.');
  }
  return url.origin;
}

export const siteOrigin = resolveOrigin(candidate);
