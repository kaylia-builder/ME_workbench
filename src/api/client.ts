import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { apiUrl, normalizeConnection, type NativeConnection } from './connection';

// Access tokens stay in memory. They are never bundled or written to localStorage.
let nativeConnection: NativeConnection | null = null;
export function setNativeConnection(connection: NativeConnection | null) {
  nativeConnection = connection ? normalizeConnection(connection) : null;
}

export async function probeNativeConnection(connection: NativeConnection) {
  const candidate = normalizeConnection(connection);
  const response = await CapacitorHttp.request({
    url: apiUrl(candidate.url, '/health'),
    method: 'GET',
    headers: { Authorization: `Bearer ${candidate.token}` },
    responseType: 'json',
    connectTimeout: 10_000,
    readTimeout: 20_000,
    disableRedirects: true,
  });
  if (response.status === 401) throw new Error('The workspace access token was rejected.');
  if (response.status !== 200 || response.data?.mode !== 'demo-and-me-readonly')
    throw new Error('This server did not return a ME Workbench health response.');
  return candidate;
}

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  if (Capacitor.isNativePlatform()) {
    if (!nativeConnection) throw new Error('Connect to your workspace server first.');
    const response = await CapacitorHttp.request({
      url: apiUrl(nativeConnection.url, path),
      method,
      headers: {
        Authorization: `Bearer ${nativeConnection.token}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(body === undefined ? {} : { data: body }),
      responseType: 'json',
      connectTimeout: 10_000,
      readTimeout: 60_000,
      disableRedirects: true,
    });
    if (response.status === 401) throw new Error('The workspace access token was rejected.');
    if (response.status < 200 || response.status >= 300)
      throw new Error(response.data?.error || 'Request failed.');
    return response.data as T;
  }
  const response = await fetch(apiUrl('', path), {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('The local API is unavailable. Start both services with npm run dev.');
  }
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data as T;
}
