import React from 'react';
import ReactDOM from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import App from './App';
import { NativeWorkspace } from './components/NativeWorkspace';
import './styles.css';
document.documentElement.dataset.native = String(Capacitor.isNativePlatform());
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <NativeWorkspace>
      <App />
    </NativeWorkspace>
  </React.StrictMode>
);
