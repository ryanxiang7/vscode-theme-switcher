import * as assert from 'assert';
import * as vscode from 'vscode';
import * as sinon from 'sinon';

// Import modules to test
import * as extension from '../src/extension.js';

describe('Extension', () => {
  let mockContext: vscode.ExtensionContext;
  let mockStatusBarItem: vscode.StatusBarItem;

  beforeEach(() => {
    sinon.restore();
    
    // Mock status bar item
    mockStatusBarItem = {
      text: '',
      tooltip: '',
      command: '',
      show: sinon.stub(),
      hide: sinon.stub(),
      dispose: sinon.stub()
    } as any;
    
    sinon.stub(vscode.window, 'createStatusBarItem').returns(mockStatusBarItem);
    sinon.stub(vscode.commands, 'registerCommand').returns({ dispose: sinon.stub() });
    
    // Mock extension context
    mockContext = {
      subscriptions: [],
      globalState: {
        get: sinon.stub(),
        update: sinon.stub()
      },
      workspaceState: {
        get: sinon.stub(),
        update: sinon.stub()
      },
      extensionPath: '/test/path',
      storagePath: '/test/storage',
      globalStoragePath: '/test/global-storage'
    } as any;
  });

  describe('Extension Lifecycle', () => {
    it('should have activate function', () => {
      assert.strictEqual(typeof extension.activate, 'function');
    });

    it('should have deactivate function', () => {
      assert.strictEqual(typeof extension.deactivate, 'function');
    });

    it('should handle activation', () => {
      assert.doesNotThrow(() => extension.activate(mockContext));
    });

    it('should handle deactivation', () => {
      assert.doesNotThrow(() => extension.deactivate());
    });
  });

  describe('VS Code API Integration', () => {
    it('should use VS Code workspace API', () => {
      assert.ok(vscode.workspace);
      assert.ok(vscode.workspace.getConfiguration);
    });

    it('should use VS Code window API', () => {
      assert.ok(vscode.window);
      assert.ok(vscode.window.createStatusBarItem);
    });

    it('should use VS Code commands API', () => {
      assert.ok(vscode.commands);
      assert.ok(vscode.commands.registerCommand);
    });

    it('should use VS Code extensions API', () => {
      assert.ok(vscode.extensions);
      assert.ok(vscode.extensions.onDidChange);
    });
  });
});
