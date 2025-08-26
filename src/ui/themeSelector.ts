// 主题选择器界面
import * as vscode from 'vscode';
import { getAvailableThemes, categorizeThemes } from '../utils/themeUtils';
import { getConfig, updateConfigValue } from '../utils/config';

export interface ThemeQuickPickItem extends vscode.QuickPickItem {
    themeId: string;
    category: 'light' | 'dark' | 'other';
}

/**
 * 显示主题选择器
 */
export async function showThemeSelector(type?: 'light' | 'dark'): Promise<string | undefined> {
    const themes = await getAvailableThemes();
    const categorized = categorizeThemes(themes);
    const config = getConfig();
    
    let availableThemes: string[];
    let title: string;
    
    if (type === 'light') {
        availableThemes = [...categorized.light, ...categorized.other];
        title = 'Select Light Theme';
    } else if (type === 'dark') {
        availableThemes = [...categorized.dark, ...categorized.other];
        title = 'Select Dark Theme';
    } else {
        availableThemes = themes;
        title = 'Select Theme';
    }
    
    const items: ThemeQuickPickItem[] = availableThemes.map(theme => {
        let category: 'light' | 'dark' | 'other' = 'other';
        if (categorized.light.includes(theme)) {category = 'light';}
        else if (categorized.dark.includes(theme)) {category = 'dark';}
        
        const isCurrentLight = theme === config.themes.light;
        const isCurrentDark = theme === config.themes.dark;
        const currentTheme = vscode.workspace.getConfiguration('workbench').get<string>('colorTheme', '');
        const isActive = theme === currentTheme;
        
        let description = '';
        if (isActive) {description += '$(check) Active';}
        if (isCurrentLight) {description += ' $(sun) Light Theme';}
        if (isCurrentDark) {description += ' $(moon) Dark Theme';}
        
        return {
            label: theme,
            description: description.trim(),
            detail: getCategoryIcon(category) + ' ' + category.charAt(0).toUpperCase() + category.slice(1),
            themeId: theme,
            category
        };
    });
    
    const quickPick = vscode.window.createQuickPick<ThemeQuickPickItem>();
    quickPick.title = title;
    quickPick.placeholder = 'Choose a theme to preview and apply';
    quickPick.items = items;
    quickPick.canSelectMany = false;
    
    // 预览功能
    let originalTheme: string | undefined;
    
    quickPick.onDidChangeActive(async (items) => {
        if (items.length > 0) {
            if (!originalTheme) {
                originalTheme = vscode.workspace.getConfiguration('workbench').get<string>('colorTheme', '');
            }
            await applyTheme(items[0].themeId);
        }
    });
    
    return new Promise((resolve) => {
        quickPick.onDidAccept(async () => {
            const selected = quickPick.selectedItems[0];
            if (selected) {
                await applyTheme(selected.themeId);
                resolve(selected.themeId);
            } else {
                resolve(undefined);
            }
            quickPick.dispose();
        });
        
        quickPick.onDidHide(() => {
            // 恢复原主题如果用户取消
            if (originalTheme) {
                applyTheme(originalTheme);
            }
            resolve(undefined);
            quickPick.dispose();
        });
        
        quickPick.show();
    });
}

/**
 * 显示主题配置向导
 */
export async function showThemeConfigWizard(): Promise<void> {
    const config = getConfig();
    
    // 步骤1: 选择亮色主题
    const lightTheme = await showThemeSelector('light');
    if (lightTheme) {
        await updateConfigValue('lightTheme', lightTheme);
        vscode.window.showInformationMessage(`Light theme set to: ${lightTheme}`);
    }
    
    // 步骤2: 选择暗色主题
    const darkTheme = await showThemeSelector('dark');
    if (darkTheme) {
        await updateConfigValue('darkTheme', darkTheme);
        vscode.window.showInformationMessage(`Dark theme set to: ${darkTheme}`);
    }
    
    // 步骤3: 配置自动切换
    const autoSwitchOptions = [
        {
            label: '$(clock) Time-based switching',
            description: 'Switch themes based on specific times',
            mode: 'time'
        },
        {
            label: '$(sun) Sunrise/Sunset switching',
            description: 'Switch themes based on sunrise and sunset times',
            mode: 'sunrise-sunset'
        },

        {
            label: '$(x) Manual switching only',
            description: 'Disable automatic switching',
            mode: 'manual'
        }
    ];
    
    const modeChoice = await vscode.window.showQuickPick(autoSwitchOptions, {
        title: 'Choose Auto-Switch Mode',
        placeHolder: 'How would you like themes to switch automatically?'
    });
    
    if (modeChoice) {
        if (modeChoice.mode === 'manual') {
            await updateConfigValue('autoSwitch.enabled', false);
        } else {
            await updateConfigValue('autoSwitch.enabled', true);
            await updateConfigValue('autoSwitch.mode', modeChoice.mode);
            

        }
        
        vscode.window.showInformationMessage(`Auto-switch mode set to: ${modeChoice.label}`);
    }
    
    // 步骤4: 时间配置（如果选择了时间模式）
    if (modeChoice?.mode === 'time') {
        await showTimeConfigDialog();
    }
    
    vscode.window.showInformationMessage('Theme Manager configuration completed!');
}

/**
 * 显示时间配置对话框
 */
export async function showTimeConfigDialog(): Promise<void> {
    const config = getConfig();
    
    // 配置亮色主题时间
    const lightTime = await vscode.window.showInputBox({
        title: 'Light Theme Time',
        prompt: 'Enter the time to switch to light theme (HH:MM format)',
        value: config.schedule.lightTime,
        validateInput: (value) => {
            if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(value)) {
                return 'Please enter time in HH:MM format (e.g., 07:00)';
            }
            return undefined;
        }
    });
    
    if (lightTime) {
        await updateConfigValue('switchTime.light', lightTime);
    }
    
    // 配置暗色主题时间
    const darkTime = await vscode.window.showInputBox({
        title: 'Dark Theme Time',
        prompt: 'Enter the time to switch to dark theme (HH:MM format)',
        value: config.schedule.darkTime,
        validateInput: (value) => {
            if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(value)) {
                return 'Please enter time in HH:MM format (e.g., 19:00)';
            }
            return undefined;
        }
    });
    
    if (darkTime) {
        await updateConfigValue('switchTime.dark', darkTime);
    }
}

/**
 * 显示主题预览
 */
export async function showThemePreview(): Promise<void> {
    const config = getConfig();
    const currentTheme = vscode.workspace.getConfiguration('workbench').get<string>('colorTheme', '');
    
    const previewOptions = [
        {
            label: `$(sun) ${config.themes.light}`,
            description: 'Light theme',
            theme: config.themes.light
        },
        {
            label: `$(moon) ${config.themes.dark}`,
            description: 'Dark theme',
            theme: config.themes.dark
        },
        {
            label: `$(arrow-left) ${currentTheme}`,
            description: 'Return to current theme',
            theme: currentTheme
        }
    ];
    
    const choice = await vscode.window.showQuickPick(previewOptions, {
        title: 'Theme Preview',
        placeHolder: 'Select a theme to preview'
    });
    
    if (choice) {
        await applyTheme(choice.theme);
    }
}

// 辅助函数
function getCategoryIcon(category: 'light' | 'dark' | 'other'): string {
    switch (category) {
        case 'light': return '$(sun)';
        case 'dark': return '$(moon)';
        case 'other': return '$(symbol-color)';
    }
}

async function applyTheme(themeName: string): Promise<void> {
    await vscode.workspace.getConfiguration('workbench').update(
        'colorTheme',
        themeName,
        vscode.ConfigurationTarget.Global
    );
}
