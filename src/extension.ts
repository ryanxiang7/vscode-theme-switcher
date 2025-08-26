// The module 'vscode' contains the VS Code extensibility API
import * as vscode from 'vscode';
import { calculateSunTimes, getDefaultLocation, formatTime, SunTimes, Location } from './utils/sunTimes';
import { getConfig, onConfigChange, ThemeManagerConfig, parseTimeToMinutes, minutesToTimeString } from './utils/config';
import { showTimeConfigDialog } from './ui/themeSelector';
import { StatusBarManager } from './ui/statusBar';
import { onExtensionChange, refreshThemeCache } from './utils/themeManager';

import { themeManagerLogger, logger } from './utils/logger';

// 增强的主题管理器类
class ThemeManager {
    private autoSwitchTimer: ReturnType<typeof setInterval> | undefined;
    public statusBarManager: StatusBarManager;
    private context: vscode.ExtensionContext;
    private config: ThemeManagerConfig;

    private configDisposable: vscode.Disposable | undefined;
    private extensionChangeDisposable: vscode.Disposable | undefined;
    private lastSwitchTime: Date | undefined;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.config = getConfig();
        this.statusBarManager = new StatusBarManager(this.config);
    }

    // 初始化主题管理器
    public initialize() {
        themeManagerLogger.startOperation('Theme Manager Initialization');
        themeManagerLogger.info('Current configuration', {
            autoSwitch: this.config.autoSwitch,
            themes: this.config.themes,
            schedule: this.config.schedule,
            location: this.config.location
        });
        
        this.setupAutoSwitch();
        this.setupSystemThemeListener();
        this.setupExtensionChangeListener();
        this.statusBarManager.updateDisplay();
        
        // 显示欢迎消息（仅首次使用）
        this.showWelcomeMessage();
        
        themeManagerLogger.endOperation('Theme Manager Initialization');
    }

    // 设置自动切换
    private setupAutoSwitch() {
        themeManagerLogger.startOperation('Auto Switch Setup');
        
        if (this.autoSwitchTimer) {
            themeManagerLogger.debug('Clearing existing timer');
            clearInterval(this.autoSwitchTimer);
            this.autoSwitchTimer = undefined;
        }

        if (this.config.autoSwitch.enabled) {
            themeManagerLogger.info(`Auto switch enabled with mode: ${this.config.autoSwitch.mode}`);
            
            // 立即检查一次
            themeManagerLogger.debug('Performing initial theme check');
            this.checkAndSwitchTheme();
            
            // 根据模式设置不同的检查间隔
            const interval = this.getCheckInterval();
            themeManagerLogger.info(`Setting timer with interval: ${interval}ms (${interval/1000}s)`);
            
            this.autoSwitchTimer = setInterval(() => {
                themeManagerLogger.timerEvent(`Timer triggered at ${new Date().toLocaleTimeString()}`, interval);
                themeManagerLogger.debug(`Monitoring mode: ${this.config.autoSwitch.mode}`);
                themeManagerLogger.debug('Extension status: Running normally');
                this.checkAndSwitchTheme();
                themeManagerLogger.debug('Timer check completed');
            }, interval);
            
            this.statusBarManager.setAutoSwitchActive(true);
            themeManagerLogger.operationSuccess('Auto switch timer started');
        } else {
            themeManagerLogger.info('Auto switch disabled');
            this.statusBarManager.setAutoSwitchActive(false);
        }
        
        themeManagerLogger.endOperation('Auto Switch Setup');
    }

    // 获取检查间隔
    private getCheckInterval(): number {
        switch (this.config.autoSwitch.mode) {
            case 'sunrise-sunset':
                return 300000; // 5分钟，日出日落时间变化较慢
            case 'time':
            default:
                return 10000; // 10秒，时间模式
        }
    }

    // 检查并切换主题
    private checkAndSwitchTheme() {
        try {
            const now = new Date();
            themeManagerLogger.debug(`Starting theme switch check at ${now.toLocaleString()}`);
            themeManagerLogger.debug(`Current mode: ${this.config.autoSwitch.mode}`);
            themeManagerLogger.debug(`Auto switch status: ${this.config.autoSwitch.enabled ? 'Enabled' : 'Disabled'}`);
            
            const currentTheme = vscode.workspace.getConfiguration('workbench').get<string>('colorTheme', 'Unknown');
            themeManagerLogger.debug('Theme configuration', {
                current: currentTheme,
                light: this.config.themes.light,
                dark: this.config.themes.dark
            });
            
            let targetTheme: string | null = null;
            let nextSwitchTime: Date | undefined;

            switch (this.config.autoSwitch.mode) {
                case 'sunrise-sunset':
                    themeManagerLogger.debug('Using sunrise-sunset mode');
                    const sunResult = this.getSunriseBasedTheme();
                    targetTheme = sunResult.theme;
                    nextSwitchTime = sunResult.nextSwitch;
                    break;
                case 'time':
                default:
                    themeManagerLogger.debug('Using time-based mode');
                    const timeResult = this.getTimeBasedTheme();
                    targetTheme = timeResult.theme;
                    nextSwitchTime = timeResult.nextSwitch;
                    break;
            }

            themeManagerLogger.info(`Target theme determined: ${targetTheme}`);
            if (nextSwitchTime) {
                themeManagerLogger.debug(`Next switch time: ${nextSwitchTime.toLocaleString()}`);
            }

            if (targetTheme) {
                this.applyTheme(targetTheme);
            }

            if (nextSwitchTime) {
                this.statusBarManager.setNextSwitchTime(nextSwitchTime);
            }
        } catch (error) {
            themeManagerLogger.operationFailed('Theme switch check', error);
            if (this.config.ui.showNotifications) {
                vscode.window.showErrorMessage(`Theme Manager: ${error}`);
            }
        }
    }

    // 获取基于时间的主题
    private getTimeBasedTheme(): { theme: string; nextSwitch: Date } {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        themeManagerLogger.startOperation('Time-based Theme Calculation');
        themeManagerLogger.debug(`Current time: ${now.toLocaleTimeString()} (${currentTime} minutes)`);
        themeManagerLogger.debug('Schedule configuration', {
            lightTime: this.config.schedule.lightTime,
            darkTime: this.config.schedule.darkTime
        });
        
        const lightTimeMinutes = parseTimeToMinutes(this.config.schedule.lightTime);
        const darkTimeMinutes = parseTimeToMinutes(this.config.schedule.darkTime);
        
        themeManagerLogger.debug('Time in minutes', {
            light: lightTimeMinutes,
            dark: darkTimeMinutes
        });

        let shouldUseLightTheme: boolean;
        let nextSwitchMinutes: number;
        
        if (lightTimeMinutes < darkTimeMinutes) {
            // 正常情况：如 07:00 到 19:00
            themeManagerLogger.debug('Normal time range mode (light time < dark time)');
            shouldUseLightTheme = currentTime >= lightTimeMinutes && currentTime < darkTimeMinutes;
            nextSwitchMinutes = shouldUseLightTheme ? darkTimeMinutes : lightTimeMinutes;
            themeManagerLogger.debug(`Should use ${shouldUseLightTheme ? 'light' : 'dark'} theme`);
        } else {
            // 跨天情况：如 19:00 到 07:00
            themeManagerLogger.debug('Cross-day time range mode (light time > dark time)');
            shouldUseLightTheme = currentTime >= lightTimeMinutes || currentTime < darkTimeMinutes;
            if (currentTime >= lightTimeMinutes) {
                // 当前在夜间时段，下次切换到暗色主题是明天的darkTime
                nextSwitchMinutes = darkTimeMinutes + 24 * 60;
                themeManagerLogger.debug('Currently in evening period, next switch to tomorrow dark time');
            } else {
                // 当前在白天时段，下次切换到亮色主题是今天的lightTime
                nextSwitchMinutes = lightTimeMinutes;
                themeManagerLogger.debug('Currently in day period, next switch to today light time');
            }
            themeManagerLogger.debug(`Should use ${shouldUseLightTheme ? 'light' : 'dark'} theme`);
        }

        const targetTheme = shouldUseLightTheme ? this.config.themes.light : this.config.themes.dark;
        
        // 计算下次切换时间
        const nextSwitch = new Date(now);
        if (nextSwitchMinutes >= 24 * 60) {
            nextSwitch.setDate(nextSwitch.getDate() + 1);
            nextSwitchMinutes -= 24 * 60;
        }
        nextSwitch.setHours(Math.floor(nextSwitchMinutes / 60), nextSwitchMinutes % 60, 0, 0);
        
        themeManagerLogger.info(`Selected theme: ${targetTheme}`);
        themeManagerLogger.debug(`Next switch time: ${nextSwitch.toLocaleString()}`);
        themeManagerLogger.endOperation('Time-based Theme Calculation');
        
        return { theme: targetTheme, nextSwitch };
    }

    // 获取基于日出日落的主题
    private getSunriseBasedTheme(): { theme: string; nextSwitch: Date } {
        const location: Location = getDefaultLocation(this.config.location.city);
        
        themeManagerLogger.startOperation('Sunrise-sunset Theme Calculation');
        themeManagerLogger.debug('Location configuration', {
            city: this.config.location.city,
            latitude: location.latitude,
            longitude: location.longitude
        });
        
        const now = new Date();
        const sunTimes = calculateSunTimes(now, location);
        
        themeManagerLogger.debug('Sun times calculation', {
            current: now.toLocaleString(),
            sunrise: sunTimes.sunrise.toLocaleString(),
            sunset: sunTimes.sunset.toLocaleString()
        });
        
        const currentTime = now.getTime();
        const sunriseTime = sunTimes.sunrise.getTime();
        const sunsetTime = sunTimes.sunset.getTime();
        
        themeManagerLogger.debug('Timestamps', {
            current: currentTime,
            sunrise: sunriseTime,
            sunset: sunsetTime
        });
        
        let shouldUseLightTheme: boolean;
        let nextSwitch: Date;
        
        if (currentTime >= sunriseTime && currentTime < sunsetTime) {
            // 白天
            themeManagerLogger.debug('Currently in daytime period (after sunrise, before sunset)');
            shouldUseLightTheme = true;
            nextSwitch = sunTimes.sunset;
            themeManagerLogger.debug(`Next switch: today sunset at ${sunTimes.sunset.toLocaleString()}`);
        } else {
            // 夜晚
            themeManagerLogger.debug('Currently in nighttime period');
            shouldUseLightTheme = false;
            if (currentTime >= sunsetTime) {
                // 今天日落后，下次切换是明天日出
                themeManagerLogger.debug('After today sunset, calculating tomorrow sunrise');
                const tomorrow = new Date(now);
                tomorrow.setDate(tomorrow.getDate() + 1);
                const tomorrowSunTimes = calculateSunTimes(tomorrow, location);
                nextSwitch = tomorrowSunTimes.sunrise;
                themeManagerLogger.debug(`Next switch: tomorrow sunrise at ${tomorrowSunTimes.sunrise.toLocaleString()}`);
            } else {
                // 今天日出前，下次切换是今天日出
                themeManagerLogger.debug('Before today sunrise, waiting for today sunrise');
                nextSwitch = sunTimes.sunrise;
                themeManagerLogger.debug(`Next switch: today sunrise at ${sunTimes.sunrise.toLocaleString()}`);
            }
        }
        
        const targetTheme = shouldUseLightTheme ? this.config.themes.light : this.config.themes.dark;
        themeManagerLogger.info(`Selected theme: ${targetTheme} (${shouldUseLightTheme ? 'light' : 'dark'})`);
        themeManagerLogger.endOperation('Sunrise-sunset Theme Calculation');
        
        return { theme: targetTheme, nextSwitch };
    }





    // 显示欢迎消息和初始化默认配置
    private async showWelcomeMessage(): Promise<void> {
        const hasShownWelcome = this.context.globalState.get('hasShownWelcome', false);
        
        if (!hasShownWelcome) {
            themeManagerLogger.startOperation('First-time Setup');
            
            // 设置默认城市为北京
            const config = vscode.workspace.getConfiguration('themeManager');
            const currentCity = config.get<string>('location.city');
            if (!currentCity) {
                await config.update('location.city', '北京', vscode.ConfigurationTarget.Global);
                themeManagerLogger.info('Default city set to Beijing');
            }
            
            // 显示欢迎消息
            const choice = await vscode.window.showInformationMessage(
                '🎨 Welcome to Theme Manager!\n\nDefault settings have been configured:\n• Auto switch mode: Sunrise-sunset\n• Dark theme: Default Dark+\n• Light theme: Default Light+\n• Location: Beijing\n\nWould you like to configure themes further?',
                'Configure Now',
                'Configure Later',
                'View Settings'
            );
            
            switch (choice) {
                case 'Configure Now':
                case 'View Settings':
                    vscode.commands.executeCommand('workbench.action.openSettings', 'themeManager');
                    break;
                default:
                    // 稍后配置或关闭对话框
                    vscode.window.showInformationMessage(
                        'You can access Theme Manager settings anytime through the status bar theme icon or command palette.'
                    );
                    break;
            }
            
            await this.context.globalState.update('hasShownWelcome', true);
            themeManagerLogger.endOperation('First-time Setup');
        }
    }

    // 应用主题
    public async applyTheme(themeName: string): Promise<void> {
        try {
            themeManagerLogger.startOperation('Theme Application');
            const currentTheme = vscode.workspace.getConfiguration('workbench').get<string>('colorTheme', '');
            
            themeManagerLogger.debug('Theme comparison', {
                current: currentTheme,
                target: themeName
            });
            
            if (currentTheme !== themeName) {
                themeManagerLogger.info('Theme differs, starting switch...');
                
                await vscode.workspace.getConfiguration('workbench').update(
                    'colorTheme',
                    themeName,
                    vscode.ConfigurationTarget.Global
                );
                
                themeManagerLogger.themeSwitch(currentTheme, themeName);
                themeManagerLogger.debug(`Switch time: ${new Date().toLocaleString()}`);
                
                this.statusBarManager.setNextSwitchTime(this.getNextSwitchTime() || new Date());
                this.statusBarManager.setAutoSwitchActive(this.config.autoSwitch.enabled);
                this.statusBarManager.updateDisplay();
                
                // 记录主题切换历史
                this.recordThemeSwitch(themeName);
                
                themeManagerLogger.debug('Status bar updated');
            } else {
                themeManagerLogger.debug('Theme is the same, no switch needed');
            }
            
            themeManagerLogger.endOperation('Theme Application');
        } catch (error) {
            themeManagerLogger.operationFailed('Theme application', error);
            if (this.config.ui.showNotifications) {
                vscode.window.showErrorMessage(`Failed to apply theme: ${themeName}`);
            }
        }
    }

    // 记录主题切换历史
    private recordThemeSwitch(themeName: string): void {
        themeManagerLogger.startOperation('Theme Switch Recording');
        themeManagerLogger.debug('Recording theme switch', {
            theme: themeName,
            timestamp: new Date().toLocaleString()
        });
        
        const history = this.context.globalState.get<Array<{theme: string, timestamp: number}>>('themeHistory', []);
        history.push({ theme: themeName, timestamp: Date.now() });
        
        themeManagerLogger.debug(`History record count: ${history.length}`);
        
        // 只保留最近50条记录
        if (history.length > 50) {
            themeManagerLogger.debug('Cleaning history records, keeping latest 50');
            history.splice(0, history.length - 50);
        }
        
        this.context.globalState.update('themeHistory', history);
        themeManagerLogger.endOperation('Theme Switch Recording');
    }

    // 获取下次切换时间
    private getNextSwitchTime(): Date | null {
        if (!this.config.autoSwitch.enabled) {
            return null;
        }
        
        const now = new Date();
        
        switch (this.config.autoSwitch.mode) {
            case 'time':
                return this.getNextTimeBasedSwitch(now);
            case 'sunrise-sunset':
                return this.getNextSunriseBasedSwitch(now);

            default:
                return null;
        }
    }

    // 获取下次基于时间的切换时间
    private getNextTimeBasedSwitch(now: Date): Date {
        const lightTime = this.parseTime(this.config.schedule.lightTime);
        const darkTime = this.parseTime(this.config.schedule.darkTime);
        
        const todayLight = new Date(now);
        todayLight.setHours(lightTime.hours, lightTime.minutes, 0, 0);
        
        const todayDark = new Date(now);
        todayDark.setHours(darkTime.hours, darkTime.minutes, 0, 0);
        
        if (now < todayLight) {
            return todayLight;
        } else if (now < todayDark) {
            return todayDark;
        } else {
            // 明天的浅色主题时间
            const tomorrowLight = new Date(todayLight);
            tomorrowLight.setDate(tomorrowLight.getDate() + 1);
            return tomorrowLight;
        }
    }

    // 获取下次基于日出日落的切换时间
    private getNextSunriseBasedSwitch(now: Date): Date {
        const location: Location = getDefaultLocation(this.config.location.city);
        
        const times = calculateSunTimes(now, location);
        
        if (now < times.sunrise) {
            return times.sunrise;
        } else if (now < times.sunset) {
            return times.sunset;
        } else {
            // 明天的日出时间
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const tomorrowTimes = calculateSunTimes(tomorrow, location);
            return tomorrowTimes.sunrise;
        }
    }

    // 解析时间字符串
    private parseTime(timeStr: string): { hours: number; minutes: number } {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return { hours, minutes };
    }

    // 设置系统主题监听器
    private setupSystemThemeListener() {
        // 清理现有的配置监听器
        if (this.configDisposable) {
            this.configDisposable.dispose();
        }
        
        // 监听配置变化
        this.configDisposable = vscode.workspace.onDidChangeConfiguration((event) => {
            if (event.affectsConfiguration('themeManager')) {
                themeManagerLogger.info('Configuration change detected');
                themeManagerLogger.debug('ThemeManager configuration changed, resetting auto switch');
                this.updateConfig();
            }
        });
    }

    // 设置扩展变化监听器
    private setupExtensionChangeListener() {
        // 清理现有的扩展变化监听器
        if (this.extensionChangeDisposable) {
            this.extensionChangeDisposable.dispose();
        }
        
        // 监听扩展变化，刷新主题缓存
        this.extensionChangeDisposable = onExtensionChange(() => {
            themeManagerLogger.info('Extension change detected, refreshing theme cache');
            refreshThemeCache();
        });
    }

    // 更新配置
    public updateConfig() {
        themeManagerLogger.startOperation('Configuration Update');
        const oldConfig = this.config;
        this.config = getConfig();
        
        themeManagerLogger.info('Configuration changes detected');
        themeManagerLogger.configChange('autoSwitch.mode', oldConfig.autoSwitch.mode, this.config.autoSwitch.mode);
        themeManagerLogger.configChange('autoSwitch.enabled', oldConfig.autoSwitch.enabled, this.config.autoSwitch.enabled);
        themeManagerLogger.configChange('themes.light', oldConfig.themes.light, this.config.themes.light);
        themeManagerLogger.configChange('themes.dark', oldConfig.themes.dark, this.config.themes.dark);
        
        this.setupAutoSwitch();
        this.statusBarManager.updateDisplay();
        
        themeManagerLogger.endOperation('Configuration Update');
    }

    // 手动切换主题
    public async toggleTheme(): Promise<void> {
        themeManagerLogger.startOperation('Manual Theme Toggle');
        
        const currentTheme = vscode.workspace.getConfiguration('workbench').get<string>('colorTheme', '');
        const targetTheme = currentTheme === this.config.themes.light ? this.config.themes.dark : this.config.themes.light;
        
        themeManagerLogger.debug('Manual toggle configuration', {
            current: currentTheme,
            target: targetTheme,
            lightTheme: this.config.themes.light,
            darkTheme: this.config.themes.dark
        });
        
        await this.applyTheme(targetTheme);
        
        if (this.config.ui.showNotifications) {
            vscode.window.showInformationMessage(`Switched to ${targetTheme}`);
        }
        
        themeManagerLogger.endOperation('Manual Theme Toggle');
    }

    // 启用自动切换
    public async enableAutoSwitch(): Promise<void> {
        themeManagerLogger.startOperation('Enable Auto Switch');
        themeManagerLogger.debug(`Current auto switch status: ${this.config.autoSwitch.enabled}`);
        
        await vscode.workspace.getConfiguration('themeManager').update(
            'autoSwitch.enabled',
            true,
            vscode.ConfigurationTarget.Global
        );
        
        this.config = getConfig();
        this.setupAutoSwitch();
        
        themeManagerLogger.operationSuccess('Auto switch enabled');
        
        if (this.config.ui.showNotifications) {
            vscode.window.showInformationMessage('Auto theme switching enabled');
        }
        
        themeManagerLogger.endOperation('Enable Auto Switch');
    }

    // 禁用自动切换
    public async disableAutoSwitch(): Promise<void> {
        themeManagerLogger.startOperation('Disable Auto Switch');
        themeManagerLogger.debug(`Current auto switch status: ${this.config.autoSwitch.enabled}`);
        
        await vscode.workspace.getConfiguration('themeManager').update(
            'autoSwitch.enabled',
            false,
            vscode.ConfigurationTarget.Global
        );
        
        this.config = getConfig();
        
        if (this.autoSwitchTimer) {
            clearInterval(this.autoSwitchTimer);
            this.autoSwitchTimer = undefined;
        }
        
        this.statusBarManager.setAutoSwitchActive(false);
        this.statusBarManager.updateDisplay();
        
        themeManagerLogger.operationSuccess('Auto switch disabled');
        
        if (this.config.ui.showNotifications) {
            vscode.window.showInformationMessage('Auto theme switching disabled');
        }
        
        themeManagerLogger.endOperation('Disable Auto Switch');
    }



    // 显示主题历史
    public async showThemeHistory(): Promise<void> {
        const history = this.context.globalState.get<Array<{theme: string, timestamp: number}>>('themeHistory', []);
        
        if (history.length === 0) {
            vscode.window.showInformationMessage('No theme history available');
            return;
        }
        
        const items = history.slice(-10).reverse().map(entry => ({
            label: entry.theme,
            description: new Date(entry.timestamp).toLocaleString()
        }));
        
        const selected = await vscode.window.showQuickPick(items, {
            placeHolder: 'Select a theme from history'
        });
        
        if (selected) {
            await this.applyTheme(selected.label);
        }
    }

    // 清理资源
    public dispose() {
        if (this.autoSwitchTimer) {
            clearInterval(this.autoSwitchTimer);
            this.autoSwitchTimer = undefined;
        }
        
        if (this.configDisposable) {
            this.configDisposable.dispose();
        }
        
        if (this.extensionChangeDisposable) {
            this.extensionChangeDisposable.dispose();
        }
        
        this.statusBarManager.dispose();
    }
}

// 全局主题管理器实例
let themeManager: ThemeManager;

// 插件激活时调用
export function activate(context: vscode.ExtensionContext) {
    logger.info('Theme Manager extension is now active!');

    // 创建主题管理器实例
    themeManager = new ThemeManager(context);
    themeManager.initialize();

    // 注册命令
    const commands = [
        vscode.commands.registerCommand('themeManager.toggleTheme', () => themeManager.toggleTheme()),
        vscode.commands.registerCommand('themeManager.enableAutoSwitch', () => themeManager.enableAutoSwitch()),
        vscode.commands.registerCommand('themeManager.disableAutoSwitch', () => themeManager.disableAutoSwitch()),
        vscode.commands.registerCommand('themeManager.showTimeConfig', () => showTimeConfigDialog()),
        vscode.commands.registerCommand('themeManager.showThemeHistory', () => themeManager.showThemeHistory())
    ];

    // 将命令添加到订阅列表
    context.subscriptions.push(...commands, themeManager);

    // 显示激活消息（仅在非首次使用时显示）
    const hasShownWelcome = context.globalState.get('hasShownWelcome', false);
    if (hasShownWelcome) {
        logger.info('Theme Manager extension is ready and running!');
    }
    
    return {
        // 导出API供其他扩展使用
        api: {
            getCurrentTheme: () => vscode.workspace.getConfiguration('workbench').get<string>('colorTheme', ''),
            setTheme: async (themeName: string) => await themeManager.applyTheme(themeName),
            getConfig: () => getConfig(),
            isAutoSwitchEnabled: () => getConfig().autoSwitch.enabled
        }
    };
}

// 插件停用时调用
export function deactivate() {
    logger.info('Theme Manager extension is now deactivated!');
    if (themeManager) {
        themeManager.dispose();
    }
    // 清理工作会由dispose方法自动处理
}
