import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';
import { AppRoutes } from '@/routes/AppRoutes';
import { defaultToastOptions } from '@/utils/toast';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="bottom-right"
          reverseOrder={false}
          toastOptions={defaultToastOptions}
        />
      </AuthProvider>
    </BrowserRouter>
  );
};
