import React from 'react';
import { AuthProvider } from './app/AuthContext';
import { ToastProvider } from './app/ToastContext';
import { LanguageProvider } from './content/LanguageContext';
import { AppRouter } from './app/router';

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <LanguageProvider>
          <AppRouter />
        </LanguageProvider>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
