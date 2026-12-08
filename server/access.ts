import { createHash, timingSafeEqual } from 'node:crypto';

export function validateAccessToken(token: string) {
  if (!/^[A-Za-z0-9_-]{32,256}$/.test(token))
    throw new Error('WORKBENCH_API_TOKEN must contain 32–256 URL-safe characters.');
  return token;
}

export function acceptsToken(header: string | undefined, expected: string) {
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(header ?? ''), digest(`Bearer ${expected}`));
}

export function serverOptions(env: NodeJS.ProcessEnv) {
  const host = env.WORKBENCH_HOST || '127.0.0.1';
  const port = Number(env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT.');
  const token = env.WORKBENCH_API_TOKEN;
  if (token) validateAccessToken(token);
  if (!['127.0.0.1', '::1', 'localhost'].includes(host) && !token)
    throw new Error('A workspace access token is required before listening beyond loopback.');
  return { host, port, token };
}
