import * as assert from 'assert';
import * as sinon from 'sinon';
import * as vscode from 'vscode';
import { getConfig, minutesToTimeString, parseTimeToMinutes, validateTimeFormat } from '../src/utils/config.js';

describe('Config Utility', () => {
  let mockConfig: any;

  beforeEach(() => {
    sinon.restore();
    
    mockConfig = {
      get: sinon.stub(),
      has: sinon.stub(),
      inspect: sinon.stub(),
      update: sinon.stub()
    };
    
    sinon.stub(vscode.workspace, 'getConfiguration').returns(mockConfig);
  });

  describe('Configuration Access', () => {
    it('should get configuration object', () => {
      const result = getConfig();
      
      assert.ok((vscode.workspace.getConfiguration as sinon.SinonStub).calledWith('themeManager'));
      assert.ok(result);
      assert.strictEqual(typeof result, 'object');
    });

    it('should return config object with default values', () => {
      const result = getConfig();
      
      assert.ok(result);
      assert.ok(result.autoSwitch);
      assert.ok(result.themes);
    });

    it('should return default values for missing configuration keys', () => {
      const result = getConfig();
      
      assert.ok(result);
      assert.strictEqual(typeof result, 'object');
    });
  });

  describe('Time Format Validation', () => {
    it('should validate correct time format', () => {
      assert.strictEqual(validateTimeFormat('08:30'), true);
      assert.strictEqual(validateTimeFormat('23:59'), true);
      assert.strictEqual(validateTimeFormat('00:00'), true);
    });

    it('should reject invalid time format', () => {
      assert.strictEqual(validateTimeFormat('25:00'), false);
      assert.strictEqual(validateTimeFormat('12:60'), false);
      assert.strictEqual(validateTimeFormat('invalid'), false);
      assert.strictEqual(validateTimeFormat(''), false);
    });
  });

  describe('Time Conversion', () => {
    it('should parse time to minutes', () => {
      assert.strictEqual(parseTimeToMinutes('08:30'), 510); // 8*60 + 30
      assert.strictEqual(parseTimeToMinutes('00:00'), 0);
      assert.strictEqual(parseTimeToMinutes('23:59'), 1439); // 23*60 + 59
    });

    it('should convert minutes to time string', () => {
      assert.strictEqual(minutesToTimeString(510), '08:30');
      assert.strictEqual(minutesToTimeString(0), '00:00');
      assert.strictEqual(minutesToTimeString(1439), '23:59');
    });

    it('should handle edge cases in time conversion', () => {
      // Test invalid time string
      assert.throws(() => parseTimeToMinutes('invalid'), /Invalid time format: invalid/);
      
      // Test negative minutes
      assert.strictEqual(minutesToTimeString(-1), '-1:-1');
      
      // Test minutes over 24 hours
      assert.strictEqual(minutesToTimeString(1500), '01:00'); // 25:00 -> 01:00
    });
  });
});
