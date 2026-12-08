export type NativeConnection = { url: string; token: string };

export function normalizeServerUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error('Enter a valid HTTPS server address.');
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw new Error('Enter a valid HTTPS server address.');
  return url.href.replace(/\/+$/, '');
}

export function normalizeConnection(connection: NativeConnection): NativeConnection {
  const url = normalizeServerUrl(connection.url);
  const token = connection.token.trim();
  if (!/^[A-Za-z0-9_-]{32,256}$/.test(token))
    throw new Error('Enter the workspace access token supplied by the server owner.');
  return { url, token };
}

export function apiUrl(base: string, path: string): string {
  // Internal API paths must never replace the configured server or escape its prefix.
  if (!/^\/[A-Za-z0-9/_-]*(\?[A-Za-z0-9_=&%.,-]*)?$/.test(path))
    throw new Error('Invalid API path.');
  return `${base}/api${path}`;
}
