// 配置管理工具
import * as vscode from 'vscode';
import { Location } from './sunTimes';

export interface ThemeManagerConfig {
    autoSwitch: {
        enabled: boolean;
        mode: 'time' | 'sunrise-sunset';
    };
    themes: {
        light: string;
        dark: string;
    };
    schedule: {
        lightTime: string;
        darkTime: string;
    };
    location: {
        city: string;
    };
    ui: {
        showStatusBar: boolean;
        showNotifications: boolean;
        statusBarFormat: 'icon-only' | 'theme-name' | 'full';
    };
}

const CONFIG_SECTION = 'themeManager';

/**
 * 获取完整配置
 */
export function getConfig(): ThemeManagerConfig {
    const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
    
    return {
        autoSwitch: {
            enabled: config.get('autoSwitch.enabled', false),
            mode: config.get('autoSwitch.mode', 'time')
        },
        themes: {
            light: config.get('lightTheme', 'Default Light+'),
            dark: config.get('darkTheme', 'Default Dark+')
        },
        schedule: {
            lightTime: config.get('switchTime.light', '07:00'),
            darkTime: config.get('switchTime.dark', '19:00')
        },
        location: {
            city: config.get('location.city', '北京')
        },
        ui: {
            showStatusBar: config.get('ui.showStatusBar', true),
            showNotifications: config.get('ui.showNotifications', true),
            statusBarFormat: config.get('ui.statusBarFormat', 'full')
        }
    };
}

/**
 * 更新配置项
 */
export async function updateConfig<K extends keyof ThemeManagerConfig>(
    section: K,
    value: Partial<ThemeManagerConfig[K]>,
    target: vscode.ConfigurationTarget = vscode.ConfigurationTarget.Global
): Promise<void> {
    const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
    const currentValue = config.get(section, {});
    const newValue = { ...currentValue, ...value };
    
    await config.update(section, newValue, target);
}

/**
 * 更新单个配置值
 */
export async function updateConfigValue(
    key: string,
    value: any,
    target: vscode.ConfigurationTarget = vscode.ConfigurationTarget.Global
): Promise<void> {
    const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
    await config.update(key, value, target);
}

/**
 * 验证时间格式 (HH:MM)
 */
export function validateTimeFormat(time: string): boolean {
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return timeRegex.test(time);
}



/**
 * 解析时间字符串为分钟数
 */
export function parseTimeToMinutes(time: string): number {
    if (!validateTimeFormat(time)) {
        throw new Error(`Invalid time format: ${time}`);
    }
    
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

/**
 * 将分钟数转换为时间字符串
 */
export function minutesToTimeString(minutes: number): string {
    const hours = Math.floor(minutes / 60) % 24;
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

/**
 * 获取配置变化监听器
 */
export function onConfigChange(callback: (config: ThemeManagerConfig) => void): vscode.Disposable {
    return vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration(CONFIG_SECTION)) {
            callback(getConfig());
        }
    });
}

/**
 * 重置配置到默认值
 */
export async function resetConfig(): Promise<void> {
    const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
    const keys = [
        'autoSwitch.enabled',
        'autoSwitch.mode',
        'lightTheme',
        'darkTheme',
        'switchTime.light',
        'switchTime.dark',
        'location.city',
        'ui.showStatusBar',
        'ui.showNotifications',
        'ui.statusBarFormat'
    ];
    
    for (const key of keys) {
        await config.update(key, undefined, vscode.ConfigurationTarget.Global);
    }
}

/**
 * 导出配置
 */
export function exportConfig(): string {
    const config = getConfig();
    return JSON.stringify(config, null, 2);
}

/**
 * 导入配置
 */
export async function importConfig(configJson: string): Promise<void> {
    try {
        const config: Partial<ThemeManagerConfig> = JSON.parse(configJson);
        
        // 验证并应用配置
        if (config.autoSwitch) {
            await updateConfig('autoSwitch', config.autoSwitch);
        }
        if (config.themes) {
            await updateConfigValue('lightTheme', config.themes.light);
            await updateConfigValue('darkTheme', config.themes.dark);
        }
        if (config.schedule) {
            if (validateTimeFormat(config.schedule.lightTime)) {
                await updateConfigValue('switchTime.light', config.schedule.lightTime);
            }
            if (validateTimeFormat(config.schedule.darkTime)) {
                await updateConfigValue('switchTime.dark', config.schedule.darkTime);
            }
        }
        if (config.location) {
            await updateConfig('location', config.location);
        }
        if (config.ui) {
            await updateConfig('ui', config.ui);
        }
        
    } catch (error) {
        throw new Error(`Failed to import configuration: ${error}`);
    }
}
