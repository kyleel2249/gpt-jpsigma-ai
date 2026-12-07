import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'com.jpsigma.ai',
  appName: 'JP Jopearl AI',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    FirebaseAuthentication: { skipNativeAuth: false },
    FirebaseFirestore: { },
  },
};
export default config;
