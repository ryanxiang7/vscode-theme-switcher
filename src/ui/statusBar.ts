// 状态栏管理器
import * as vscode from 'vscode';
import { ThemeManagerConfig } from '../utils/config';


export class StatusBarManager {
    private statusBarItem: vscode.StatusBarItem;
    private config: ThemeManagerConfig;
    private nextSwitchTime?: Date;
    private isAutoSwitchActive: boolean = false;

    constructor(config: ThemeManagerConfig) {
        this.config = config;
        this.statusBarItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Right,
            100
        );
        this.statusBarItem.command = 'themeManager.showQuickActions';
        
        if (config.ui.showStatusBar) {
            this.statusBarItem.show();
        }
        
        this.updateDisplay();
    }

    /**
     * 更新配置
     */
    public updateConfig(config: ThemeManagerConfig): void {
        this.config = config;
        
        if (config.ui.showStatusBar) {
            this.statusBarItem.show();
        } else {
            this.statusBarItem.hide();
        }
        
        this.updateDisplay();
    }

    /**
     * 设置下次切换时间
     */
    public setNextSwitchTime(time: Date): void {
        this.nextSwitchTime = time;
        this.updateDisplay();
    }

    /**
     * 设置自动切换状态
     */
    public setAutoSwitchActive(active: boolean): void {
        this.isAutoSwitchActive = active;
        this.updateDisplay();
    }

    /**
     * 更新显示内容
     */
    public updateDisplay(): void {
        const currentTheme = vscode.workspace.getConfiguration('workbench')
            .get<string>('colorTheme', '');
        
        const { text, tooltip } = this.generateDisplayContent(currentTheme);
        
        this.statusBarItem.text = text;
        this.statusBarItem.tooltip = tooltip;
    }

    /**
     * 生成显示内容
     */
    private generateDisplayContent(currentTheme: string): { text: string; tooltip: string } {
        const format = this.config.ui.statusBarFormat;
        let text = '';
        let tooltip = '';
        
        // 图标
        const icon = this.getStatusIcon();
        
        // 根据格式生成文本
        switch (format) {
            case 'icon-only':
                text = icon;
                break;
            case 'theme-name':
                text = `${icon} ${this.shortenThemeName(currentTheme)}`;
                break;
            case 'full':
            default:
                text = `${icon} ${this.shortenThemeName(currentTheme)}`;
                if (this.nextSwitchTime && this.isAutoSwitchActive) {
                    const timeUntilSwitch = this.getTimeUntilSwitch();
                    if (timeUntilSwitch) {
                        text += ` (${timeUntilSwitch})`;
                    }
                }
                break;
        }
        
        // 生成详细的tooltip
        tooltip = this.generateTooltip(currentTheme);
        
        return { text, tooltip };
    }

    /**
     * 获取状态图标
     */
    private getStatusIcon(): string {
        if (!this.config.autoSwitch.enabled) {
            return '$(circle-outline)';
        }
        
        if (this.isAutoSwitchActive) {
            switch (this.config.autoSwitch.mode) {
                case 'time':
                    return '$(clock)';
                case 'sunrise-sunset':
                    return '$(sun)';

                default:
                    return '$(sync)';
            }
        }
        
        return '$(sync~spin)';
    }

    /**
     * 缩短主题名称
     */
    private shortenThemeName(themeName: string): string {
        // 移除常见前缀和后缀
        let shortened = themeName
            .replace(/^Default\s+/, '')
            .replace(/\s+\+$/, '')
            .replace(/\s+Theme$/, '')
            .replace(/\s+\(.*\)$/, '');
        
        // 如果仍然太长，截断
        if (shortened.length > 15) {
            shortened = shortened.substring(0, 12) + '...';
        }
        
        return shortened;
    }

    /**
     * 获取距离下次切换的时间
     */
    private getTimeUntilSwitch(): string | null {
        if (!this.nextSwitchTime) {return null;}
        
        const now = new Date();
        const diff = this.nextSwitchTime.getTime() - now.getTime();
        
        if (diff <= 0) {return null;}
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        
        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        } else if (minutes > 0) {
            return `${minutes}m`;
        } else {
            return '<1m';
        }
    }

    /**
     * 生成详细的tooltip
     */
    private generateTooltip(currentTheme: string): string {
        const lines: string[] = [
            `Theme Manager - ${currentTheme}`
        ];
        
        // 自动切换状态
        if (this.config.autoSwitch.enabled) {
            lines.push(`Auto-switch: ${this.config.autoSwitch.mode} mode`);
            
            if (this.nextSwitchTime) {
                const timeStr = this.nextSwitchTime.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                });
                lines.push(`Next switch: ${timeStr}`);
            }
        } else {
            lines.push('Auto-switch: disabled');
        }
        
        // 配置的主题
        lines.push('');
        lines.push(`Light theme: ${this.config.themes.light}`);
        lines.push(`Dark theme: ${this.config.themes.dark}`);
        
        // 操作提示
        lines.push('');
        lines.push('Click for quick actions');
        
        return lines.join('\n');
    }

    /**
     * 显示快速操作菜单
     */
    public async showQuickActions(): Promise<void> {
        const currentTheme = vscode.workspace.getConfiguration('workbench')
            .get<string>('colorTheme', '');
        
        const actions: vscode.QuickPickItem[] = [];
        
        // 主题切换选项
        const isLightTheme = currentTheme === this.config.themes.light;
        const targetTheme = isLightTheme ? this.config.themes.dark : this.config.themes.light;
        const targetIcon = isLightTheme ? '$(moon)' : '$(sun)';
        
        actions.push({
            label: `${targetIcon} Switch to ${targetTheme}`,
            description: 'Toggle between light and dark themes'
        });
        
        // 自动切换控制
        if (this.config.autoSwitch.enabled) {
            actions.push({
                label: '$(debug-pause) Disable Auto-switch',
                description: 'Turn off automatic theme switching'
            });
        } else {
            actions.push({
                label: '$(play) Enable Auto-switch',
                description: 'Turn on automatic theme switching'
            });
        }
        
        // 其他操作
        actions.push(
            {
                label: '$(symbol-color) Choose Themes',
                description: 'Select light and dark themes'
            },
            {
                label: '$(settings-gear) Open Settings',
                description: 'Configure theme manager settings'
            },
            {
                label: '$(info) Show Status',
                description: 'Display current configuration'
            }
        );
        
        const choice = await vscode.window.showQuickPick(actions, {
            title: 'Theme Manager Quick Actions',
            placeHolder: 'Choose an action'
        });
        
        if (choice) {
            await this.handleQuickAction(choice.label);
        }
    }

    /**
     * 处理快速操作
     */
    private async handleQuickAction(action: string): Promise<void> {
        if (action.includes('Switch to')) {
            await vscode.commands.executeCommand('themeManager.toggleTheme');
        } else if (action.includes('Disable Auto-switch')) {
            await vscode.commands.executeCommand('themeManager.disableAutoSwitch');
        } else if (action.includes('Enable Auto-switch')) {
            await vscode.commands.executeCommand('themeManager.enableAutoSwitch');
        } else if (action.includes('Choose Themes')) {
            await vscode.commands.executeCommand('themeManager.configureThemes');
        } else if (action.includes('Open Settings')) {
            await vscode.commands.executeCommand('themeManager.openSettings');
        } else if (action.includes('Show Status')) {
            await vscode.commands.executeCommand('themeManager.showStatus');
        }
    }

    /**
     * 显示状态信息
     */
    public async showStatus(): Promise<void> {
        const config = this.config;
        const currentTheme = vscode.workspace.getConfiguration('workbench')
            .get<string>('colorTheme', '');
        
        const statusLines: string[] = [
            '# Theme Manager Status',
            '',
            `**Current Theme:** ${currentTheme}`,
            `**Light Theme:** ${config.themes.light}`,
            `**Dark Theme:** ${config.themes.dark}`,
            '',
            `**Auto-switch:** ${config.autoSwitch.enabled ? 'Enabled' : 'Disabled'}`,
        ];
        
        if (config.autoSwitch.enabled) {
            statusLines.push(`**Mode:** ${config.autoSwitch.mode}`);
            
            if (config.autoSwitch.mode === 'time') {
                statusLines.push(
                    `**Light Time:** ${config.schedule.lightTime}`,
                    `**Dark Time:** ${config.schedule.darkTime}`
                );
            }
            
            if (this.nextSwitchTime) {
                statusLines.push(
                    `**Next Switch:** ${this.nextSwitchTime.toLocaleString()}`
                );
            }
        }
        
        const document = await vscode.workspace.openTextDocument({
            content: statusLines.join('\n'),
            language: 'markdown'
        });
        
        await vscode.window.showTextDocument(document);
    }

    /**
     * 清理资源
     */
    public dispose(): void {
        this.statusBarItem.dispose();
    }
}
