import { db, auth } from './firebase';
import { collection, addDoc } from 'firebase/firestore';

export type LogSeverity = 'info' | 'warning' | 'error' | 'critical';

export interface LogEntry {
  action: string;
  restaurantId?: string;
  details?: Record<string, any>;
  severity?: LogSeverity;
}

const IS_DEV = import.meta.env.DEV;

/**
 * Lightweight Logger for RestoFlow SaaS
 * - In Dev: Logs to console
 * - In Prod: Logs to Firestore 'activity_logs' + Console error for criticals
 */
export const logger = {
  
  /**
   * Log an event. Fire-and-forget (non-blocking).
   */
  log: async ({ action, restaurantId, details, severity = 'info' }: LogEntry) => {
    
    // 1. Console Output (Dev only, or Error/Critical in Prod)
    if (IS_DEV) {
      const style = severity === 'error' || severity === 'critical' 
        ? 'color: red; font-weight: bold;' 
        : 'color: blue; font-weight: bold;';
      console.log(`%c[${severity.toUpperCase()}] ${action}`, style, details);
    } else if (severity === 'error' || severity === 'critical') {
      console.error(`[${severity.toUpperCase()}] ${action}`, details);
    }

    // 2. Persist to Database (Production & Dev)
    try {
      const currentUser = auth.currentUser;

      await addDoc(collection(db, 'activity_logs'), {
        action,
        restaurantId: restaurantId || null,
        userId: currentUser?.uid || null, // Capture actor if authenticated
        details: details || {},
        severity,
        createdAt: new Date().toISOString()
      });
    } catch (e) {
      console.warn('Failed to push log to Firestore:', e);
    }
  },

  /**
   * Helper for Info logs
   */
  info: (action: string, details?: any, restaurantId?: string) => {
    logger.log({ action, details, restaurantId, severity: 'info' });
  },

  /**
   * Helper for Errors
   */
  error: (action: string, error: any, restaurantId?: string) => {
    logger.log({ 
      action, 
      details: { 
        message: error?.message || String(error), 
        stack: error?.stack,
        full_error: error 
      }, 
      restaurantId, 
      severity: 'error' 
    });
  }
};
