// 简单的日志系统测试
const { Logger, logger, themeManagerLogger } = require('./dist/extension.js');

// 测试基础日志功能
console.log('=== Testing Logger System ===');

// 测试通用日志器
logger.info('Testing general logger');
logger.debug('This is a debug message');
logger.warn('This is a warning message');
logger.error('This is an error message');

// 测试主题管理器日志器
themeManagerLogger.startOperation('Test Operation');
themeManagerLogger.info('Theme manager test message');
themeManagerLogger.debug('Theme manager debug info', { theme: 'Dark+' });
themeManagerLogger.themeSwitch('Light Theme', 'Dark Theme');
themeManagerLogger.operationSuccess('Operation completed successfully');
themeManagerLogger.endOperation('Test Operation');

console.log('=== Logger Test Completed ===');