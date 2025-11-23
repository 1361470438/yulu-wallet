import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yulu.wallet',
  appName: '煜露小钱包',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    // 这里可以配置特定插件的权限，例如相机
  }
};

export default config;