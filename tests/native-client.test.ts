import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiUrl, normalizeConnection, normalizeServerUrl } from '../src/api/connection';

const device = vi.hoisted(() => ({
  native: true,
  request: vi.fn(),
  clipboard: vi.fn(),
  write: vi.fn(),
  share: vi.fn(),
}));
vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => device.native },
  CapacitorHttp: { request: device.request },
}));
vi.mock('@capacitor/clipboard', () => ({ Clipboard: { write: device.clipboard } }));
vi.mock('@capacitor/filesystem', () => ({
  Filesystem: { writeFile: device.write },
  Directory: { Cache: 'CACHE' },
  Encoding: { UTF8: 'utf8' },
}));
vi.mock('@capacitor/share', () => ({ Share: { share: device.share } }));
import { api, probeNativeConnection, setNativeConnection } from '../src/api/client';
import { copyText, exportJson } from '../src/lib/device';

const connection = { url: 'https://workspace.example/team/', token: 't'.repeat(40) };
beforeEach(() => {
  vi.resetAllMocks();
  device.native = true;
  setNativeConnection(null);
});
afterEach(() => vi.unstubAllGlobals());

describe('mobile workspace transport', () => {
  it('rejects insecure endpoints, URL credentials, query tokens and invalid access tokens', () => {
    for (const url of [
      'http://workspace.example',
      'https://user:pass@workspace.example',
      'https://workspace.example?token=secret',
      'https://workspace.example/#secret',
      'not a url',
    ])
      expect(() => normalizeServerUrl(url)).toThrow();
    expect(normalizeConnection(connection).url).toBe('https://workspace.example/team');
    expect(() => normalizeConnection({ ...connection, token: 'short' })).toThrow();
  });
  it('requires an explicit connection and validates the health response before using it', async () => {
    await expect(api('/workspace')).rejects.toThrow('Connect to your workspace');
    device.request.mockResolvedValueOnce({ status: 401 });
    await expect(probeNativeConnection(connection)).rejects.toThrow('token was rejected');
    device.request.mockResolvedValueOnce({ status: 200, data: { mode: 'some-other-server' } });
    await expect(probeNativeConnection(connection)).rejects.toThrow('health response');
    device.request.mockResolvedValueOnce({ status: 200, data: { mode: 'demo-and-me-readonly' } });
    expect(await probeNativeConnection(connection)).toEqual({
      ...connection,
      url: 'https://workspace.example/team',
    });
    expect(device.request.mock.lastCall?.[0].disableRedirects).toBe(true);
  });
  it('preserves API prefixes, sends JSON and authorization, and clears access on disconnect', async () => {
    setNativeConnection(connection);
    device.request.mockResolvedValue({ status: 200, data: { id: 'saved' } });
    expect(await api('/tests', 'POST', { name: 'phone' })).toEqual({ id: 'saved' });
    expect(device.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'https://workspace.example/team/api/tests',
        method: 'POST',
        data: { name: 'phone' },
        headers: {
          Authorization: `Bearer ${connection.token}`,
          'Content-Type': 'application/json',
        },
        disableRedirects: true,
      })
    );
    expect(apiUrl('https://workspace.example', '/runs?limit=50&testId=abc')).toBe(
      'https://workspace.example/api/runs?limit=50&testId=abc'
    );
    for (const bad of ['/runs?x=#', '/runs?x=1:2', '/../secret', '//evil.example'])
      expect(() => apiUrl('https://workspace.example', bad)).toThrow('Invalid API path');
    await expect(api('//elsewhere.example')).rejects.toThrow('Invalid API path');
    await expect(api('/../secret')).rejects.toThrow('Invalid API path');
    device.request.mockResolvedValue({ status: 401 });
    await expect(api('/workspace')).rejects.toThrow('token was rejected');
    setNativeConnection(null);
    await expect(api('/workspace')).rejects.toThrow('Connect to your workspace');
  });
  it('retains same-origin fetch for the existing browser app', async () => {
    device.native = false;
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetcher);
    expect(await api('/health')).toEqual({ ok: true });
    expect(fetcher).toHaveBeenCalledWith('/api/health', expect.any(Object));
    expect(device.request).not.toHaveBeenCalled();
  });
  it('copies and shares generated JSON through the native plugins', async () => {
    await copyText('response');
    expect(device.clipboard).toHaveBeenCalledWith({ string: 'response' });
    device.write.mockResolvedValue({ uri: 'file:///cache/exports/test.json' });
    expect(await exportJson('test.json', { schemaVersion: 1 })).toBe('share');
    expect(device.write).toHaveBeenCalledWith(
      expect.objectContaining({
        path: 'exports/test.json',
        directory: 'CACHE',
        data: '{\n  "schemaVersion": 1\n}',
      })
    );
    expect(device.share).toHaveBeenCalledWith({
      title: 'ME Workbench',
      files: ['file:///cache/exports/test.json'],
    });
    await expect(exportJson('../private.json', {})).rejects.toThrow('Invalid export filename');
  });
});
