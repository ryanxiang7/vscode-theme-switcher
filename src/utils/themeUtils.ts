// 主题工具函数
import * as vscode from 'vscode';
import { logger } from './logger';

/**
 * 获取所有可用的主题列表
 */
export async function getAvailableThemes(): Promise<string[]> {
    try {
        // 执行命令获取主题列表
        const themes = await vscode.commands.executeCommand<any[]>('workbench.action.selectTheme');
        
        // 如果命令不返回主题列表，使用预定义列表
        if (!themes || !Array.isArray(themes)) {
            return getDefaultThemes();
        }
        
        return themes.map(theme => theme.label || theme.id || theme).filter(Boolean);
    } catch (error) {
        logger.warn('Failed to get themes from command, using default list', error);
        return getDefaultThemes();
    }
}

/**
 * 获取默认主题列表
 */
function getDefaultThemes(): string[] {
    return [
        'Default Dark+',
        'Default Light+',
        'Dark (Visual Studio)',
        'Light (Visual Studio)',
        'Dark High Contrast',
        'Light High Contrast',
        'Abyss',
        'Kimbie Dark',
        'Monokai',
        'Monokai Dimmed',
        'Quiet Light',
        'Red',
        'Solarized Dark',
        'Solarized Light',
        'Tomorrow Night Blue'
    ];
}

/**
 * 主题分类结果
 */
export interface CategorizedThemes {
    light: string[];
    dark: string[];
    other: string[];
}

/**
 * 将主题按类型分类
 */
export function categorizeThemes(themes: string[]): CategorizedThemes {
    const result: CategorizedThemes = {
        light: [],
        dark: [],
        other: []
    };
    
    themes.forEach(theme => {
        const lowerName = theme.toLowerCase();
        
        // 检查是否为亮色主题
        if (lowerName.includes('light') || 
            lowerName.includes('white') || 
            lowerName.includes('bright') ||
            lowerName.includes('day')) {
            result.light.push(theme);
        }
        // 检查是否为暗色主题
        else if (lowerName.includes('dark') || 
                 lowerName.includes('black') || 
                 lowerName.includes('night') ||
                 lowerName.includes('monokai') ||
                 lowerName.includes('abyss')) {
            result.dark.push(theme);
        }
        // 其他主题
        else {
            result.other.push(theme);
        }
    });
    
    return result;
}