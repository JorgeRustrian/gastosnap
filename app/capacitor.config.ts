import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.davinci.gastosnap',
  appName: 'GastoSnap',
  webDir: 'www',
  server: {
    // El backend corre en la computadora por HTTP (desde el emulador es http://10.0.2.2:8080).
    // La app se sirve como http://localhost para que el WebView permita esas llamadas
    // y cleartext habilita el tráfico HTTP en Android.
    androidScheme: 'http',
    cleartext: true,
  },
};

export default config;
