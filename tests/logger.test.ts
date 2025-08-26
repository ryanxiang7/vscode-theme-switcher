import * as assert from 'assert';
import * as sinon from 'sinon';
import { logger } from '../src/utils/logger.js';

describe('Logger Utility', () => {
  beforeEach(() => {
    sinon.restore();
    // Mock console methods
    sinon.stub(console, 'log');
    sinon.stub(console, 'info');
    sinon.stub(console, 'warn');
    sinon.stub(console, 'error');
    sinon.stub(console, 'debug');
  });

  describe('Basic Logging', () => {
    it('should have logging methods', () => {
      assert.strictEqual(typeof logger.info, 'function');
      assert.strictEqual(typeof logger.error, 'function');
      assert.strictEqual(typeof logger.warn, 'function');
      assert.strictEqual(typeof logger.debug, 'function');
    });

    it('should handle basic logging calls', () => {
      assert.doesNotThrow(() => {
        logger.info('Test Component', 'Test message');
        logger.error('Test Component', 'Error message');
        logger.warn('Test Component', 'Warning message');
        logger.debug('Test Component', 'Debug message');
      });
    });
  });

  describe('Message Formatting', () => {
    it('should handle multiple arguments', () => {
      assert.doesNotThrow(() => {
        // @ts-ignore
        logger.info('Test', 'Message', 'arg1', 'arg2');
      });
    });

    it('should handle error objects', () => {
      const error = new Error('Test error');
      assert.doesNotThrow(() => {
        // @ts-ignore
        logger.error('Test', 'Error occurred:', error);
      });
    });

    it('should handle undefined and null values', () => {
      assert.doesNotThrow(() => {
        // @ts-ignore
        logger.info('Test', undefined, null);
      });
    });
  });

  describe('Logger Structure', () => {
    it('should be an object with methods', () => {
      assert.strictEqual(typeof logger, 'object');
      assert.ok(logger);
    });
  });
});
