/**
 * Senior-Level Error Types & Definitions
 * Replaces generic "Something went wrong" with actionable, typed errors.
 */

export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface AppError {
  code: string;
  message: string; // User-friendly message
  technicalDetails?: string; // For logging
  severity: ErrorSeverity;
  actionLabel?: string; // e.g., "Retry", "Contact Support"
  actionCallback?: () => void;
}

export const ErrorMessages: Record<string, AppError> = {
  // Network Errors
  NETWORK_OFFLINE: {
    code: 'NET_001',
    message: "You're offline. We've saved your action and will sync when connected.",
    severity: 'medium',
    actionLabel: 'Retry Now',
  },
  NETWORK_TIMEOUT: {
    code: 'NET_002',
    message: "Connection timed out. The server is taking too long.",
    severity: 'high',
    actionLabel: 'Try Again',
  },
  
  // Auth Errors
  AUTH_INVALID_CREDENTIALS: {
    code: 'AUTH_001',
    message: "Incorrect email or password. Please check and try again.",
    severity: 'low',
  },
  AUTH_SESSION_EXPIRED: {
    code: 'AUTH_002',
    message: "Your session expired. Please log in again.",
    severity: 'medium',
    actionLabel: 'Log In',
  },

  // Payment Errors
  PAYMENT_DECLINED: {
    code: 'PAY_001',
    message: "Card declined. Please try a different payment method.",
    severity: 'high',
    actionLabel: 'Update Card',
  },
  PAYMENT_INSUFFICIENT_FUNDS: {
    code: 'PAY_002',
    message: "Insufficient funds in your wallet.",
    severity: 'high',
    actionLabel: 'Add Funds',
  },

  // Location Errors
  LOCATION_DENIED: {
    code: 'LOC_001',
    message: "Location access denied. We need this to find nearby drivers.",
    severity: 'high',
    actionLabel: 'Open Settings',
  },
  LOCATION_NO_DRIVERS: {
    code: 'LOC_002',
    message: "No drivers available nearby right now.",
    severity: 'medium',
    actionLabel: 'Notify Me',
  },

  // Generic
  UNKNOWN_ERROR: {
    code: 'GEN_001',
    message: "Something unexpected happened. We're looking into it.",
    severity: 'high',
    actionLabel: 'Report Issue',
  },
};

export class ErrorHandler {
  static getError(code: string): AppError {
    return ErrorMessages[code] || ErrorMessages.UNKNOWN_ERROR;
  }

  static log(error: AppError, context: string) {
    console.error(`[ErrorLog] ${context}: ${error.code} - ${error.technicalDetails || error.message}`);
    // In production, send to Sentry/Firebase Crashlytics here
  }
}
