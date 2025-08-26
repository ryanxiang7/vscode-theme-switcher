// 主题管理工具
import * as vscode from 'vscode';
import { themeManagerLogger } from './logger';

export interface ThemeInfo {
    id: string;
    label: string;
    uiTheme: string;
    path?: string;
}

export interface CategorizedThemes {
    light: ThemeInfo[];
    dark: ThemeInfo[];
    highContrast: ThemeInfo[];
    other: ThemeInfo[];
}

/**
 * 获取所有已安装的主题
 */
export async function getInstalledThemes(): Promise<ThemeInfo[]> {
    themeManagerLogger.startOperation('Get Installed Themes');
    
    // 检查缓存
    const cached = getCachedThemes();
    if (cached) {
        themeManagerLogger.debug(`Using cached theme list with ${cached.length} themes`);
        return cached;
    }
    
    try {
        // 使用VS Code API获取所有已安装的主题
        const extensions = vscode.extensions.all;
        const themes: ThemeInfo[] = [];
        
        // 添加内置主题
        const builtInThemes = getBuiltInThemes();
        themes.push(...builtInThemes);
        
        // 遍历所有扩展，查找主题扩展
        for (const extension of extensions) {
            if (extension.packageJSON?.contributes?.themes) {
                const extensionThemes = extension.packageJSON.contributes.themes;
                
                for (const theme of extensionThemes) {
                    themes.push({
                        id: theme.id || theme.label,
                        label: theme.label,
                        uiTheme: theme.uiTheme || 'vs-dark',
                        path: theme.path
                    });
                }
            }
        }
        
        // 缓存结果
        setCachedThemes(themes);
        
        themeManagerLogger.operationSuccess(`Found ${themes.length} installed themes`);
        themeManagerLogger.endOperation('Get Installed Themes');
        
        return themes;
    } catch (error) {
        themeManagerLogger.operationFailed('Failed to get installed themes', error);
        const fallbackThemes = getBuiltInThemes();
        setCachedThemes(fallbackThemes);
        return fallbackThemes; // fallback到内置主题
    }
}

/**
 * 获取内置主题列表
 */
function getBuiltInThemes(): ThemeInfo[] {
    return [
        { id: 'Default Dark+', label: 'Default Dark+', uiTheme: 'vs-dark' },
        { id: 'Default Light+', label: 'Default Light+', uiTheme: 'vs' },
        { id: 'Dark (Visual Studio)', label: 'Dark (Visual Studio)', uiTheme: 'vs-dark' },
        { id: 'Light (Visual Studio)', label: 'Light (Visual Studio)', uiTheme: 'vs' },
        { id: 'Dark High Contrast', label: 'Dark High Contrast', uiTheme: 'hc-black' },
        { id: 'Light High Contrast', label: 'Light High Contrast', uiTheme: 'hc-light' },
        { id: 'Abyss', label: 'Abyss', uiTheme: 'vs-dark' },
        { id: 'Kimbie Dark', label: 'Kimbie Dark', uiTheme: 'vs-dark' },
        { id: 'Monokai', label: 'Monokai', uiTheme: 'vs-dark' },
        { id: 'Monokai Dimmed', label: 'Monokai Dimmed', uiTheme: 'vs-dark' },
        { id: 'Quiet Light', label: 'Quiet Light', uiTheme: 'vs' },
        { id: 'Red', label: 'Red', uiTheme: 'vs-dark' },
        { id: 'Solarized Dark', label: 'Solarized Dark', uiTheme: 'vs-dark' },
        { id: 'Solarized Light', label: 'Solarized Light', uiTheme: 'vs' },
        { id: 'Tomorrow Night Blue', label: 'Tomorrow Night Blue', uiTheme: 'vs-dark' }
    ];
}

/**
 * 按类型分类主题
 */
export function categorizeThemes(themes: ThemeInfo[]): CategorizedThemes {
    const categorized: CategorizedThemes = {
        light: [],
        dark: [],
        highContrast: [],
        other: []
    };
    
    for (const theme of themes) {
        if (theme.uiTheme === 'hc-black' || theme.uiTheme === 'hc-light') {
            categorized.highContrast.push(theme);
        } else if (theme.uiTheme === 'vs' || isLightTheme(theme)) {
            categorized.light.push(theme);
        } else if (theme.uiTheme === 'vs-dark' || isDarkTheme(theme)) {
            categorized.dark.push(theme);
        } else {
            categorized.other.push(theme);
        }
    }
    
    return categorized;
}

/**
 * 检查是否为亮色主题
 */
function isLightTheme(theme: ThemeInfo): boolean {
    const lightKeywords = ['light', 'bright', 'white', 'day'];
    const name = theme.label.toLowerCase();
    return lightKeywords.some(keyword => name.includes(keyword));
}

/**
 * 检查是否为暗色主题
 */
function isDarkTheme(theme: ThemeInfo): boolean {
    const darkKeywords = ['dark', 'black', 'night', 'dim'];
    const name = theme.label.toLowerCase();
    return darkKeywords.some(keyword => name.includes(keyword));
}

/**
 * 获取当前活动主题
 */
export function getCurrentTheme(): string {
    return vscode.workspace.getConfiguration('workbench').get<string>('colorTheme', 'Default Dark+');
}

/**
 * 应用主题
 */
export async function applyTheme(themeId: string): Promise<void> {
    try {
        themeManagerLogger.startOperation('Apply Theme');
        themeManagerLogger.debug(`Applying theme: ${themeId}`);
        
        await vscode.workspace.getConfiguration('workbench').update(
            'colorTheme',
            themeId,
            vscode.ConfigurationTarget.Global
        );
        
        themeManagerLogger.operationSuccess(`Theme applied: ${themeId}`);
        themeManagerLogger.endOperation('Apply Theme');
    } catch (error) {
        themeManagerLogger.operationFailed(`Failed to apply theme: ${themeId}`, error);
        throw error;
    }
}

/**
 * 监听扩展变化，当有新主题安装时触发回调
 */
export function onExtensionChange(callback: () => void): vscode.Disposable {
    return vscode.extensions.onDidChange(() => {
        themeManagerLogger.info('Extension change detected, possible new themes installed');
        // 延迟一点时间确保扩展完全加载
        setTimeout(() => {
            callback();
        }, 1000);
    });
}

/**
 * 刷新主题缓存
 */
let themeCache: ThemeInfo[] | null = null;

export function refreshThemeCache(): void {
    themeManagerLogger.debug('Refreshing theme cache');
    themeCache = null;
}

/**
 * 获取缓存的主题列表
 */
export function getCachedThemes(): ThemeInfo[] | null {
    return themeCache;
}

/**
 * 设置主题缓存
 */
export function setCachedThemes(themes: ThemeInfo[]): void {
    themeCache = themes;
}