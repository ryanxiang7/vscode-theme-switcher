// 主题配置对话框
import * as vscode from 'vscode';
import { getInstalledThemes, categorizeThemes, getCurrentTheme, applyTheme, ThemeInfo } from '../utils/themeManager';
import { updateConfigValue } from '../utils/config';
import { logger } from '../utils/logger';

export interface ThemeQuickPickItem extends vscode.QuickPickItem {
    themeInfo: ThemeInfo;
    isCurrentTheme?: boolean;
}

/**
 * 显示主题配置对话框
 */
export async function showThemeConfigDialog(): Promise<void> {
    try {
        logger.info('Showing theme configuration dialog');
        
        const choice = await vscode.window.showQuickPick([
            {
                label: '$(sun) Configure Light Theme',
                description: 'Select theme for daytime use',
                detail: 'Used for daytime period in time mode or sunrise-sunset mode'
            },
            {
                label: '$(moon) Configure Dark Theme',
                description: 'Select theme for nighttime use',
                detail: 'Used for nighttime period in time mode or sunrise-sunset mode'
            },
            {
                label: '$(eye) Preview Themes',
                description: 'Browse and preview all installed themes',
                detail: 'Real-time theme preview available'
            }
        ], {
            placeHolder: 'Select configuration option',
            ignoreFocusOut: true
        });
        
        if (!choice) {
            return;
        }
        
        switch (choice.label) {
            case '$(sun) Configure Light Theme':
                await configureLightTheme();
                break;
            case '$(moon) Configure Dark Theme':
                await configureDarkTheme();
                break;
            case '$(eye) Preview Themes':
                await showThemePreview();
                break;
        }
        
        logger.info('Theme configuration dialog completed');
    } catch (error) {
        logger.error('Theme configuration dialog error', error);
        vscode.window.showErrorMessage('Theme configuration failed, please try again');
    }
}

/**
 * 配置亮色主题
 */
async function configureLightTheme(): Promise<void> {
    logger.info('Configuring light theme');
    
    const themes = await getInstalledThemes();
    const categorized = categorizeThemes(themes);
    const currentLightTheme = vscode.workspace.getConfiguration('themeManager').get<string>('lightTheme', 'Default Light+');
    
    // 创建快速选择项
    const items: ThemeQuickPickItem[] = [];
    
    // 添加亮色主题
    if (categorized.light.length > 0) {
        items.push({
            label: '$(symbol-color) 亮色主题',
            kind: vscode.QuickPickItemKind.Separator,
            themeInfo: categorized.light[0] // placeholder
        });
        
        categorized.light.forEach(theme => {
            items.push({
                label: theme.label,
                description: theme.id === currentLightTheme ? '$(check) 当前选择' : '',
                detail: `UI主题: ${theme.uiTheme}`,
                themeInfo: theme,
                isCurrentTheme: theme.id === currentLightTheme
            });
        });
    }
    
    // 添加其他主题
    if (categorized.other.length > 0) {
        items.push({
            label: '$(symbol-misc) 其他主题',
            kind: vscode.QuickPickItemKind.Separator,
            themeInfo: categorized.other[0] // placeholder
        });
        
        categorized.other.forEach(theme => {
            items.push({
                label: theme.label,
                description: theme.id === currentLightTheme ? '$(check) 当前选择' : '',
                detail: `UI主题: ${theme.uiTheme}`,
                themeInfo: theme,
                isCurrentTheme: theme.id === currentLightTheme
            });
        });
    }
    
    const selected = await vscode.window.showQuickPick(
        items.filter(item => item.kind !== vscode.QuickPickItemKind.Separator),
        {
            placeHolder: '选择亮色主题（白天使用）',
            ignoreFocusOut: true,
            matchOnDescription: true,
            matchOnDetail: true
        }
    );
    
    if (selected && selected.themeInfo) {
        await updateConfigValue('lightTheme', selected.themeInfo.id);
        vscode.window.showInformationMessage(`Light theme set to: ${selected.themeInfo.label}`);
        logger.info(`Light theme configured: ${selected.themeInfo.id}`);
    }
    
    logger.info('Light theme configuration completed');
}

/**
 * 配置暗色主题
 */
async function configureDarkTheme(): Promise<void> {
    logger.info('Configuring dark theme');
    
    const themes = await getInstalledThemes();
    const categorized = categorizeThemes(themes);
    const currentDarkTheme = vscode.workspace.getConfiguration('themeManager').get<string>('darkTheme', 'Default Dark+');
    
    // 创建快速选择项
    const items: ThemeQuickPickItem[] = [];
    
    // 添加暗色主题
    if (categorized.dark.length > 0) {
        items.push({
            label: '$(symbol-color) 暗色主题',
            kind: vscode.QuickPickItemKind.Separator,
            themeInfo: categorized.dark[0] // placeholder
        });
        
        categorized.dark.forEach(theme => {
            items.push({
                label: theme.label,
                description: theme.id === currentDarkTheme ? '$(check) 当前选择' : '',
                detail: `UI主题: ${theme.uiTheme}`,
                themeInfo: theme,
                isCurrentTheme: theme.id === currentDarkTheme
            });
        });
    }
    
    // 添加高对比度主题
    if (categorized.highContrast.length > 0) {
        items.push({
            label: '$(symbol-misc) 高对比度主题',
            kind: vscode.QuickPickItemKind.Separator,
            themeInfo: categorized.highContrast[0] // placeholder
        });
        
        categorized.highContrast.forEach(theme => {
            items.push({
                label: theme.label,
                description: theme.id === currentDarkTheme ? '$(check) 当前选择' : '',
                detail: `UI主题: ${theme.uiTheme}`,
                themeInfo: theme,
                isCurrentTheme: theme.id === currentDarkTheme
            });
        });
    }
    
    // 添加其他主题
    if (categorized.other.length > 0) {
        items.push({
            label: '$(symbol-misc) 其他主题',
            kind: vscode.QuickPickItemKind.Separator,
            themeInfo: categorized.other[0] // placeholder
        });
        
        categorized.other.forEach(theme => {
            items.push({
                label: theme.label,
                description: theme.id === currentDarkTheme ? '$(check) 当前选择' : '',
                detail: `UI主题: ${theme.uiTheme}`,
                themeInfo: theme,
                isCurrentTheme: theme.id === currentDarkTheme
            });
        });
    }
    
    const selected = await vscode.window.showQuickPick(
        items.filter(item => item.kind !== vscode.QuickPickItemKind.Separator),
        {
            placeHolder: '选择暗色主题（夜晚使用）',
            ignoreFocusOut: true,
            matchOnDescription: true,
            matchOnDetail: true
        }
    );
    
    if (selected && selected.themeInfo) {
        await updateConfigValue('darkTheme', selected.themeInfo.id);
        vscode.window.showInformationMessage(`Dark theme set to: ${selected.themeInfo.label}`);
        logger.info(`Dark theme configured: ${selected.themeInfo.id}`);
    }
    
    logger.info('Dark theme configuration completed');
}

/**
 * 显示主题预览
 */
export async function showThemePreview(): Promise<void> {
    logger.info('Starting theme preview');
    
    const themes = await getInstalledThemes();
    const categorized = categorizeThemes(themes);
    const currentTheme = getCurrentTheme();
    const originalTheme = currentTheme;
    
    // 创建快速选择项
    const items: ThemeQuickPickItem[] = [];
    
    // 添加所有主题
    const allThemes = [...categorized.light, ...categorized.dark, ...categorized.highContrast, ...categorized.other];
    
    allThemes.forEach(theme => {
        items.push({
            label: theme.label,
            description: theme.id === currentTheme ? '$(check) 当前主题' : '',
            detail: `类型: ${getThemeTypeLabel(theme, categorized)}`,
            themeInfo: theme,
            isCurrentTheme: theme.id === currentTheme
        });
    });
    
    // 排序：当前主题在前，然后按名称排序
    items.sort((a, b) => {
        if (a.isCurrentTheme && !b.isCurrentTheme) {return -1;}
        if (!a.isCurrentTheme && b.isCurrentTheme) {return 1;}
        return a.label.localeCompare(b.label);
    });
    
    const quickPick = vscode.window.createQuickPick<ThemeQuickPickItem>();
    quickPick.items = items;
    quickPick.placeholder = '选择主题进行预览（ESC键恢复原主题）';
    quickPick.ignoreFocusOut = true;
    quickPick.matchOnDescription = true;
    quickPick.matchOnDetail = true;
    
    // 监听选择变化，实时预览
    quickPick.onDidChangeActive(async (items) => {
        if (items.length > 0 && items[0].themeInfo) {
            try {
                await applyTheme(items[0].themeInfo.id);
                logger.debug(`Previewing theme: ${items[0].themeInfo.id}`);
            } catch (error) {
                logger.error(`Failed to preview theme: ${items[0].themeInfo.id}`, error);
            }
        }
    });
    
    // 监听确认选择
    quickPick.onDidAccept(async () => {
        const selected = quickPick.activeItems[0];
        if (selected && selected.themeInfo) {
            await applyTheme(selected.themeInfo.id);
            vscode.window.showInformationMessage(`Theme switched to: ${selected.themeInfo.label}`);
            logger.info(`Theme confirmed: ${selected.themeInfo.id}`);
        }
        quickPick.dispose();
    });
    
    // 监听取消，恢复原主题
    quickPick.onDidHide(async () => {
        if (getCurrentTheme() !== originalTheme) {
            await applyTheme(originalTheme);
            logger.debug(`Restored original theme: ${originalTheme}`);
        }
        quickPick.dispose();
    });
    
    quickPick.show();
    
    logger.info('Theme preview interface displayed');
}

/**
 * 获取主题类型标签
 */
function getThemeTypeLabel(theme: ThemeInfo, categorized: any): string {
    if (categorized.light.includes(theme)) {
            return '亮色';
        }
        if (categorized.dark.includes(theme)) {
            return '暗色';
        }
        if (categorized.highContrast.includes(theme)) {
            return '高对比度';
        }
    return '其他';
}