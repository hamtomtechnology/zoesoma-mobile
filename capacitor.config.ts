import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.zoesoma.integratedconsultancy',
  appName: 'Zoe Soma',
  webDir: 'dist',
  server: { androidScheme: 'https' },
  plugins: {
    SplashScreen: { launchShowDuration: 1200, backgroundColor: '#123A50', showSpinner: false },
    StatusBar: { backgroundColor: '#123A50', style: 'LIGHT' }
  }
};

export default config;
