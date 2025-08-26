# Logging Documentation

This document describes the unified logging system used in the VS Code Theme Manager extension.

## 📋 Overview

The Theme Manager extension features a comprehensive English-only logging system with multiple log levels. The logging system is designed to provide clear insights into extension operations while maintaining optimal performance.

## 🎯 Key Features

- **English-only messages**: All log messages are in English for consistency
- **Multiple log levels**: DEBUG, INFO, WARN, ERROR
- **Environment-aware**: Different log levels for development vs. production
- **Structured logging**: Consistent format with timestamps and categories
- **Performance optimized**: Minimal overhead in production

## 🔍 Viewing Logs

To view the extension logs:

1. Open VS Code Developer Tools:
   - **Windows/Linux**: `Ctrl+Shift+I` or `Help > Toggle Developer Tools`
   - **macOS**: `Cmd+Option+I` or `Help > Toggle Developer Tools`

2. Navigate to the **Console** tab

3. Look for messages prefixed with the following categories:
   - `[ThemeManager]` - Core theme management operations
   - `[SunTimes]` - Sunrise/sunset calculations and location detection
   - `[Config]` - Configuration management and validation
   - `[Logger]` - Logging system operations

## 📊 Log Levels

### DEBUG Level
- **Environment**: Development only
- **Purpose**: Detailed debugging information
- **Examples**: Function entry/exit, variable values, detailed calculations
- **Format**: `[DEBUG] [Category] Message`

### INFO Level
- **Environment**: Development and production
- **Purpose**: General operational information
- **Examples**: Theme switches, configuration changes, successful operations
- **Format**: `[INFO] [Category] Message`

### WARN Level
- **Environment**: Development and production
- **Purpose**: Warning conditions that don't prevent operation
- **Examples**: Fallback operations, configuration issues, recoverable errors
- **Format**: `[WARN] [Category] Message`

### ERROR Level
- **Environment**: Development and production
- **Purpose**: Error conditions that may affect functionality
- **Examples**: Theme application failures, API errors, critical failures
- **Format**: `[ERROR] [Category] Message`

## 📊 Log Categories

### ThemeManager (`[ThemeManager]`)

Logs related to core theme management functionality:

- Extension initialization and activation
- Theme switching operations (manual and automatic)
- Auto-switch enable/disable operations
- Configuration changes and validation
- Status bar updates and interactions
- Theme history management
- Extension lifecycle events

### SunTimes (`[SunTimes]`)

Logs related to sunrise/sunset calculations:

- Location detection and city resolution
- Sunrise/sunset time calculations
- Polar condition detection and handling
- Daily recalculation processes
- Astronomical calculation errors and fallbacks
- Time zone and coordinate processing

### Config (`[Config]`)

Logs related to configuration management:

- Configuration loading and validation
- Setting changes and updates
- Default value applications
- Configuration migration
- Validation errors and corrections

### Logger (`[Logger]`)

Logs related to the logging system itself:

- Logger initialization
- Log level changes
- Environment detection
- Logging system errors

## 🔍 Detailed Log Examples

### Initialization Logs

```
[INFO] [ThemeManager] Extension activated successfully
[DEBUG] [ThemeManager] Initializing theme manager with configuration
[INFO] [ThemeManager] Auto-switch enabled: true, Mode: sunrise-sunset
[INFO] [ThemeManager] Current theme: Default Dark+
[INFO] [ThemeManager] Location: Beijing, Next switch: 07:36 (Light theme)
[DEBUG] [Config] Configuration loaded with 8 settings
```

### Theme Switching Logs

```
[DEBUG] [ThemeManager] Checking if theme switch is needed
[INFO] [ThemeManager] Current time: 14:30, Daylight period (07:36-17:26)
[DEBUG] [ThemeManager] Current theme: Default Light+ (correct for daylight)
[DEBUG] [ThemeManager] No theme switch needed
[INFO] [ThemeManager] Next automatic switch: 17:26 (Dark theme)
```

### Sunrise/Sunset Calculation Logs

```
[INFO] [SunTimes] Starting daily sun times calculation
[DEBUG] [SunTimes] Location: Beijing (39.9042°N, 116.4074°E)
[DEBUG] [SunTimes] Date: 2024-01-15, Timezone: Asia/Shanghai
[INFO] [SunTimes] Calculated - Sunrise: 07:36, Sunset: 17:26
[DEBUG] [SunTimes] Solar noon: 12:31, Day length: 9h 49m
[INFO] [SunTimes] Sun times calculation completed successfully
```

### Theme Application Logs

```
[INFO] [ThemeManager] Applying theme: Default Dark+
[DEBUG] [ThemeManager] Theme validation passed
[INFO] [ThemeManager] Theme applied successfully
[DEBUG] [ThemeManager] Status bar updated: 🌙 Dark (Auto)
[INFO] [ThemeManager] Theme switch recorded in history
```

### Configuration Change Logs

```
[INFO] [Config] Configuration change detected
[DEBUG] [Config] Light theme changed: Default Light+ → GitHub Light
[INFO] [ThemeManager] Restarting auto-switch with new configuration
[DEBUG] [ThemeManager] Next switch time recalculated: 17:26
[INFO] [ThemeManager] Configuration update completed
```

### Error and Warning Logs

```
[WARN] [SunTimes] Polar conditions detected, falling back to time mode
[ERROR] [ThemeManager] Failed to apply theme 'Custom Theme': Theme not found
[WARN] [ThemeManager] Using fallback theme: Default Dark+
[ERROR] [SunTimes] Location detection failed: Network error
[WARN] [Config] Invalid city name, using default: Beijing
```

### Location Detection Logs

```
[INFO] [SunTimes] Starting location detection for city: New York
[DEBUG] [SunTimes] City coordinates found: 40.7128°N, 74.0060°W
[INFO] [SunTimes] Location detection successful
[DEBUG] [SunTimes] Timezone detected: America/New_York
```

## 🔧 Troubleshooting with Logs

### Common Issues and Log Patterns

#### Theme Not Switching Automatically

Look for these log patterns:
```
[INFO] [ThemeManager] Theme applied successfully
[DEBUG] [ThemeManager] Auto-switch is active
```
If missing, check for:
- `[ERROR]` messages about theme availability
- `[WARN]` messages about configuration issues
- `[DEBUG]` messages showing auto-switch status

#### Incorrect Switch Times

For time mode, look for:
```
[DEBUG] [ThemeManager] Next switch: XX:XX (Theme name)
[DEBUG] [ThemeManager] Current time: XX:XX, period: light/dark
```

For sunrise-sunset mode, check:
```
[INFO] [SunTimes] Calculated - Sunrise: XX:XX, Sunset: XX:XX
[DEBUG] [SunTimes] Current time: XX:XX (daylight/night period)
```

#### Location Detection Issues

Check for location-related logs:
```
[INFO] [SunTimes] Starting location detection for city: CityName
[ERROR] [SunTimes] Location detection failed: Network error
[WARN] [Config] Invalid city name, using default: Beijing
```

#### Configuration Problems

Look for configuration validation logs:
```
[INFO] [Config] Configuration change detected
[WARN] [Config] Invalid setting value, using default
[ERROR] [Config] Configuration validation failed
```

### Debug Mode

To enable more detailed logging:

1. Set VS Code to development mode (when running from source)
2. DEBUG level logs will appear with detailed information
3. Look for `[DEBUG]` prefixed messages for step-by-step operation details

### Log Analysis Tips

1. **Filter by category**: Use browser console filters like `[ThemeManager]` or `[SunTimes]`
2. **Check timestamps**: Verify the sequence of operations
3. **Look for ERROR/WARN**: These indicate potential issues
4. **Follow the flow**: Trace operations from start to completion

### Performance Considerations

- **Production**: Only INFO, WARN, and ERROR logs are shown
- **Development**: All log levels including DEBUG are available
- **Minimal overhead**: Logging is optimized for performance
- **Structured format**: Consistent formatting for easy parsing

## 🛠️ Developer Usage

### Using the Logger in Code

```typescript
import { logger } from './utils/logger'

// Debug information (development only)
logger.debug('Detailed debugging info', { variable: value })

// General information
logger.info('Operation completed successfully')

// Warning conditions
logger.warn('Using fallback configuration')

// Error conditions
logger.error('Failed to apply theme', error)
```

### Log Message Guidelines

1. **Use English only**: All messages must be in English
2. **Be descriptive**: Include relevant context and values
3. **Use appropriate levels**: Choose the correct log level
4. **Include category**: Messages are automatically categorized
5. **Avoid sensitive data**: Don't log personal information

## 📞 Feedback and Support

When reporting issues:

1. **Enable Developer Tools**: `Help > Toggle Developer Tools`
2. **Reproduce the issue**: Perform the action that causes the problem
3. **Collect logs**: Copy relevant log messages from the Console tab
4. **Include context**: 
   - What you were trying to do
   - Your configuration settings
   - Expected vs. actual behavior
5. **Report with logs**: Use the extension's issue tracker with log information

### Useful Log Filters

In the browser console, you can filter logs:
- `[ThemeManager]` - Theme management operations
- `[SunTimes]` - Location and sun calculations
- `[ERROR]` - Only error messages
- `[WARN]` - Warning and error messages

The comprehensive logging system helps diagnose issues quickly and provides insights into the extension's operation.
