import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import firebaseConfig from '../firebase-applet-config.json';

// Register service worker for Progressive Web App (PWA) capabilities
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/firebase-messaging-sw.js', { scope: '/' })
      .then(() => navigator.serviceWorker.ready)
      .then((registration) => {
        registration.active?.postMessage({
          type: 'INIT_FIREBASE_CONFIG',
          config: {
            apiKey: firebaseConfig.apiKey,
            authDomain: firebaseConfig.authDomain,
            projectId: firebaseConfig.projectId,
            storageBucket: firebaseConfig.storageBucket,
            messagingSenderId: firebaseConfig.messagingSenderId,
            appId: firebaseConfig.appId,
          },
        });
      })
      .catch((err) => {
        console.warn('PWA Service Worker registration note:', err);
      });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
