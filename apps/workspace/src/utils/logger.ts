/**
 * Clean Logging Utility
 * Production-ready logging without emojis
 */

const isDevelopment = import.meta.env.DEV;
const isProduction = import.meta.env.PROD;

/**
 * Clean logger for production
 */
export const logger = {
  info: (message: string, ...args: any[]) => {
    if (isDevelopment) {
      console.log(`[INFO] ${message}`, ...args);
    }
  },

  warn: (message: string, ...args: any[]) => {
    console.warn(`[WARN] ${message}`, ...args);
  },

  error: (message: string, ...args: any[]) => {
    console.error(`[ERROR] ${message}`, ...args);
  },

  debug: (message: string, ...args: any[]) => {
    if (isDevelopment) {
      console.log(`[DEBUG] ${message}`, ...args);
    }
  },

  // Service-specific loggers
  service: (service: string, action: string, ...args: any[]) => {
    if (isDevelopment) {
      console.log(`[SERVICE] ${service}.${action}`, ...args);
    }
  },

  websocket: (event: string, ...args: any[]) => {
    if (isDevelopment) {
      console.log(`[WEBSOCKET] ${event}`, ...args);
    }
  },

  auth: (event: string, ...args: any[]) => {
    if (isDevelopment) {
      console.log(`[AUTH] ${event}`, ...args);
    }
  },

  workspace: (event: string, ...args: any[]) => {
    if (isDevelopment) {
      console.log(`[WORKSPACE] ${event}`, ...args);
    }
  },

  task: (event: string, ...args: any[]) => {
    if (isDevelopment) {
      console.log(`[TASK] ${event}`, ...args);
    }
  },

  ui: (event: string, ...args: any[]) => {
    if (isDevelopment) {
      console.log(`[UI] ${event}`, ...args);
    }
  }
};

/**
 * Suppress logs in production
 */
if (isProduction) {
  // Override console methods in production to reduce noise
  const noop = () => {};
  
  // Keep errors and warnings, suppress info/debug
  console.log = noop;
  console.debug = noop;
  console.info = noop;
}

export default logger;
