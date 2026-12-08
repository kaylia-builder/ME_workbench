import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dev.kaylia.meworkbench',
  appName: 'ME Workbench',
  webDir: 'dist',
  backgroundColor: '#0f0f0f',
  // Ship bundled assets, never a remote website or a development server.
  ios: { contentInset: 'never' },
};
export default config;
