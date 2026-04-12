import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.vidda.santuario',
  appName: 'Vidda',
  webDir: 'dist',
  server: {
    // ESTO ES LA CLAVE PARA EL LIVE RELOAD - Usamos localhost para mayor estabilidad con adb reverse
    url: 'http://localhost:3000',
    cleartext: true
  },
  plugins: {
    GoogleAuth: {
      scopes: ['profile', 'email'],
      serverClientId: '33590785805-1vngrhbicu2knpsbsar3alkhufmu708d.apps.googleusercontent.com',
      forceCodeForRefreshToken: true,
    },
  },
};



export default config;
