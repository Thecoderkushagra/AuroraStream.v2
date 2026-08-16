import { useContext } from 'react';
import { AuthContext, type AuthContextType } from '@/context/AuthContext';

/**
 * Custom hook to consume active authentication context.
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
