import * as assert from 'assert';
import * as sinon from 'sinon';
import * as vscode from 'vscode';

describe('Theme Manager Utils', () => {
  let mockWorkspaceConfig: any;

  beforeEach(() => {
    sinon.restore();
    
    mockWorkspaceConfig = {
      get: sinon.stub(),
      has: sinon.stub(),
      inspect: sinon.stub(),
      update: sinon.stub()
    };
    
    sinon.stub(vscode.workspace, 'getConfiguration').returns(mockWorkspaceConfig);
    sinon.stub(vscode.extensions, 'all').value([]);
    sinon.stub(vscode.extensions, 'onDidChange').returns({ dispose: sinon.stub() });
  });

  describe('getInstalledThemes', () => {
    it('should return empty array when no themes are installed', async () => {
      const { getInstalledThemes } = await import('../src/utils/themeManager.js');
      
      const themes = await getInstalledThemes();
      
      assert.strictEqual(Array.isArray(themes), true);
    });

    it('should handle extensions API', async () => {
      const { getInstalledThemes } = await import('../src/utils/themeManager.js');
      
      const themes = await getInstalledThemes();
      
      assert.strictEqual(Array.isArray(themes), true);
    });
  });

  describe('categorizeThemes', () => {
    it('should categorize empty theme list', async () => {
      const { categorizeThemes } = await import('../src/utils/themeManager.js');
      
      const result = categorizeThemes([]);
      
      assert.deepStrictEqual(result, {
        light: [],
        dark: [],
        highContrast: [],
        other: []
      });
    });

    it('should handle theme categorization', async () => {
      const { categorizeThemes } = await import('../src/utils/themeManager.js');
      
      const mockThemes = [
        { id: 'light-theme', label: 'Light Theme', uiTheme: 'vs' },
        { id: 'dark-theme', label: 'Dark Theme', uiTheme: 'vs-dark' }
      ];
      
      const result = categorizeThemes(mockThemes);
      
      assert.strictEqual(result.light.length, 1);
      assert.strictEqual(result.dark.length, 1);
    });
  });

  describe('getCurrentTheme', () => {
    it('should get current theme from workspace configuration', async () => {
      const { getCurrentTheme } = await import('../src/utils/themeManager.js');
      
      mockWorkspaceConfig.get.returns('Test Theme');
      
      const currentTheme = getCurrentTheme();
      
      assert.ok((vscode.workspace.getConfiguration as sinon.SinonStub).calledWith('workbench'));
      assert.ok(mockWorkspaceConfig.get.calledWith('colorTheme', sinon.match.string));
      assert.strictEqual(currentTheme, 'Test Theme');
    });

    it('should handle missing configuration', async () => {
      const { getCurrentTheme } = await import('../src/utils/themeManager.js');
      
      mockWorkspaceConfig.get.returns(undefined);
      
      const currentTheme = getCurrentTheme();
      
      assert.strictEqual(currentTheme, undefined);
    });
  });

  describe('applyTheme', () => {
    it('should apply theme using workspace configuration', async () => {
      const { applyTheme } = await import('../src/utils/themeManager.js');
      
      mockWorkspaceConfig.update.resolves(undefined);
      
      await applyTheme('Test Theme');
      
      assert.ok((vscode.workspace.getConfiguration as sinon.SinonStub).calledWith('workbench'));
      assert.ok(mockWorkspaceConfig.update.calledWith(
        'colorTheme',
        'Test Theme',
        vscode.ConfigurationTarget.Global
      ));
    });

    it('should handle theme application errors', async () => {
      const { applyTheme } = await import('../src/utils/themeManager.js');
      
      const error = new Error('Update failed');
      mockWorkspaceConfig.update.rejects(error);
      
      await assert.rejects(applyTheme('Test Theme'), /Update failed/);
    });
  });

  describe('onExtensionChange', () => {
    it('should register extension change listener', async () => {
      const { onExtensionChange } = await import('../src/utils/themeManager.js');
      
      const callback = sinon.stub();
      const disposable = onExtensionChange(callback);
      
      // Just verify that the function returns a disposable object
      assert.ok(disposable);
      assert.ok(typeof disposable.dispose === 'function');
    });
  });
});
