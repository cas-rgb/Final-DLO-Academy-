import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) {
              return;
            }

            if (id.includes('react') || id.includes('react-router-dom')) {
              return 'react-vendor';
            }

            if (id.includes('firebase/app')) {
              return 'firebase-app';
            }

            if (id.includes('firebase/auth')) {
              return 'firebase-auth';
            }

            if (id.includes('firebase/firestore')) {
              return 'firebase-firestore';
            }

            if (id.includes('firebase/storage')) {
              return 'firebase-storage';
            }

            if (id.includes('firebase/analytics') || id.includes('firebase/vertexai-preview') || id.includes('@google/genai')) {
              return 'ai-vendor';
            }

            if (id.includes('framer-motion')) {
              return 'motion-vendor';
            }

            if (id.includes('html2canvas')) {
              return 'certificate-vendor';
            }
          }
        }
      }
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
