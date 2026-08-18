import toast, { type ToastOptions } from 'react-hot-toast';

export type PromiseToastMessages<T> = {
  loading: string;
  success: string | ((data: T) => string);
  error: string | ((err: unknown) => string);
};

/**
 * Standard Toast Configuration matching AuroraStream Design System tokens (#09090b base, #121215 card, #27272a border).
 */
export const defaultToastOptions: ToastOptions = {
  style: {
    background: '#121215',
    color: '#ffffff',
    border: '1px solid #27272a',
    borderRadius: '16px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.6), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
    padding: '12px 18px',
    fontSize: '13px',
    fontWeight: 500,
    fontFamily: 'Urbanist, sans-serif',
    backdropFilter: 'blur(16px)',
  },
  duration: 4000,
};

/**
 * Displays a success toast with emerald/neon cyan accent.
 */
export const toastSuccess = (message: string, options?: ToastOptions): string => {
  return toast.success(message, {
    ...defaultToastOptions,
    iconTheme: {
      primary: '#10b981',
      secondary: '#121215',
    },
    ...options,
  });
};

/**
 * Displays an error toast with rose red accent.
 */
export const toastError = (message: string, options?: ToastOptions): string => {
  return toast.error(message, {
    ...defaultToastOptions,
    iconTheme: {
      primary: '#ef4444',
      secondary: '#121215',
    },
    ...options,
  });
};

/**
 * Displays an info/action toast with electric blue accent.
 */
export const toastInfo = (message: string, options?: ToastOptions): string => {
  return toast(message, {
    ...defaultToastOptions,
    icon: 'ℹ️',
    ...options,
  });
};

/**
 * Displays a warning toast with amber accent.
 */
export const toastWarning = (message: string, options?: ToastOptions): string => {
  return toast(message, {
    ...defaultToastOptions,
    icon: '⚠️',
    ...options,
  });
};

/**
 * Displays a persistent loading toast with custom cyan spinner.
 */
export const toastLoading = (message: string, options?: ToastOptions): string => {
  return toast.loading(message, {
    ...defaultToastOptions,
    ...options,
  });
};

/**
 * Wraps a promise lifecycle (loading -> success/error) with themed toast feedback.
 */
export const toastPromise = <T>(
  promise: Promise<T>,
  msgs: PromiseToastMessages<T>,
  options?: ToastOptions
): Promise<T> => {
  return toast.promise(promise, msgs, {
    ...defaultToastOptions,
    ...options,
  });
};

/**
 * Dismisses a specific toast or all active toasts.
 */
export const dismissToast = (toastId?: string): void => {
  toast.dismiss(toastId);
};

export default toast;
