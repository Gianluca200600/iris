import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gini.iris',
  appName: 'Iris',
  webDir: 'dist/iris/browser',
  plugins: {
    FirebaseAuthentication: { 
      skipNativeAuth: true, 
      providers: ['google.com'] 
    },
  }
};

export default config;
