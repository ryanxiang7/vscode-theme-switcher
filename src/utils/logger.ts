// Logger utility for Theme Manager Extension
import * as vscode from 'vscode';

// Log levels
export enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3
}

// Log level names
const LOG_LEVEL_NAMES: Record<LogLevel, string> = {
    [LogLevel.DEBUG]: 'DEBUG',
    [LogLevel.INFO]: 'INFO',
    [LogLevel.WARN]: 'WARN',
    [LogLevel.ERROR]: 'ERROR'
};

// Environment detection
function isDevelopment(): boolean {
    // Check if running in development mode
    // VS Code extension development mode can be detected by checking if we're in extension host
    return vscode.env.machineId === 'someValue' || process.env.NODE_ENV === 'development' || 
           vscode.env.sessionId.includes('dev') || 
           // Check if we're running from source (not packaged)
           __filename.includes('out') === false;
}

// Get current log level based on environment
function getCurrentLogLevel(): LogLevel {
    if (isDevelopment()) {
        return LogLevel.DEBUG; // Show all logs in development
    } else {
        return LogLevel.INFO; // Only show INFO and above in production
    }
}

// Format timestamp
function formatTimestamp(): string {
    const now = new Date();
    return now.toISOString().replace('T', ' ').substring(0, 19);
}

// Format log message
function formatMessage(level: LogLevel, component: string, message: string, data?: any): string {
    const timestamp = formatTimestamp();
    const levelName = LOG_LEVEL_NAMES[level];
    const env = isDevelopment() ? 'DEV' : 'PROD';
    
    let formattedMessage = `[${timestamp}] [${env}] [${levelName}] [${component}] ${message}`;
    
    if (data !== undefined) {
        if (typeof data === 'object') {
            formattedMessage += ` ${JSON.stringify(data, null, 2)}`;
        } else {
            formattedMessage += ` ${data}`;
        }
    }
    
    return formattedMessage;
}

// Should log based on current level
function shouldLog(level: LogLevel): boolean {
    return level >= getCurrentLogLevel();
}

// Logger class
export class Logger {
    private component: string;
    
    constructor(component: string) {
        this.component = component;
    }
    
    debug(message: string, data?: any): void {
        if (shouldLog(LogLevel.DEBUG)) {
            console.log(formatMessage(LogLevel.DEBUG, this.component, message, data));
        }
    }
    
    info(message: string, data?: any): void {
        if (shouldLog(LogLevel.INFO)) {
            console.log(formatMessage(LogLevel.INFO, this.component, message, data));
        }
    }
    
    warn(message: string, data?: any): void {
        if (shouldLog(LogLevel.WARN)) {
            console.warn(formatMessage(LogLevel.WARN, this.component, message, data));
        }
    }
    
    error(message: string, data?: any): void {
        if (shouldLog(LogLevel.ERROR)) {
            console.error(formatMessage(LogLevel.ERROR, this.component, message, data));
        }
    }
    
    // Convenience methods for common logging patterns
    startOperation(operation: string): void {
        this.info(`=== ${operation} Started ===`);
    }
    
    endOperation(operation: string): void {
        this.info(`=== ${operation} Completed ===`);
    }
    
    operationSuccess(operation: string, details?: any): void {
        this.info(`✅ ${operation} Success`, details);
    }
    
    operationFailed(operation: string, error: any): void {
        this.error(`❌ ${operation} Failed`, error);
    }
    
    configChange(property: string, oldValue: any, newValue: any): void {
        this.info(`Configuration changed: ${property}`, { from: oldValue, to: newValue });
    }
    
    themeSwitch(fromTheme: string, toTheme: string): void {
        this.info(`Theme switched: ${fromTheme} → ${toTheme}`);
    }
    
    timerEvent(event: string, interval?: number): void {
        this.debug(`🔄 Timer Event: ${event}`, interval ? { interval: `${interval}ms` } : undefined);
    }
}

// Create logger instances for different components
export const createLogger = (component: string): Logger => new Logger(component);

// Pre-defined loggers for common components
export const themeManagerLogger = createLogger('ThemeManager');
export const sunTimesLogger = createLogger('SunTimes');
export const systemThemeLogger = createLogger('SystemTheme');
export const configLogger = createLogger('Config');
export const statusBarLogger = createLogger('StatusBar');
export const geolocationLogger = createLogger('Geolocation');

// Global logger for general use
export const logger = createLogger('Extension');

// Export utility functions
export { isDevelopment, getCurrentLogLevel, LogLevel as Level };
