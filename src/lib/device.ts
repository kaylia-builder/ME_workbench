import { Capacitor } from '@capacitor/core';
import { Clipboard } from '@capacitor/clipboard';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export async function copyText(text: string) {
  if (Capacitor.isNativePlatform()) await Clipboard.write({ string: text });
  else await navigator.clipboard.writeText(text);
}

export async function exportJson(filename: string, value: unknown): Promise<'share' | 'download'> {
  if (!/^[A-Za-z0-9_-]+\.json$/.test(filename)) throw new Error('Invalid export filename.');
  const data = JSON.stringify(value, null, 2);
  if (Capacitor.isNativePlatform()) {
    // Share only this generated definition. Cache files remain available to the receiving app.
    const file = await Filesystem.writeFile({
      path: `exports/${filename}`,
      data,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
      recursive: true,
    });
    await Share.share({ title: 'ME Workbench', files: [file.uri] });
    return 'share';
  }
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'download';
}
