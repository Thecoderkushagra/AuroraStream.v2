/**
 * Generic API Response contract matching Spring Boot ApiResponse<T> backend model.
 */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

/**
 * Standard Error details matching backend ErrorDetails structure.
 */
export interface ErrorDetails {
  errorCode: string;
  message: string;
  details?: Record<string, string>;
  timestamp: string;
}
