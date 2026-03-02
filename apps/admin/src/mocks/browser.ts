/**
 * MSW Browser Worker Setup
 * This file configures the service worker for browser-based request interception.
 * Only imported dynamically when VITE_ENABLE_MOCKS=true.
 */

import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);
