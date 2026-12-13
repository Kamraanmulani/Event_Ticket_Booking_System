import '@testing-library/jest-dom/vitest';
import './dialogPolyfill';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// No test may reach a real server. A test that needs a reply mocks fetch itself.
beforeEach(() => {
  vi.stubGlobal('fetch', () => new Promise(() => {}));
});

// Vitest globals are off, so Testing Library cannot register its own cleanup.
afterEach(cleanup);
