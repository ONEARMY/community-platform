import { describe, it } from 'vitest';

import { logger } from './index';

describe('logger', () => {
  it('should support all log level methods', () => {
    (['debug', 'info', 'warn', 'error', 'fatal'] as const).forEach((level) => {
      logger[level]('test');
    });
  });
});
