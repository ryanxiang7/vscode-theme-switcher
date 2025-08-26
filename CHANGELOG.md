# Change Log

All notable changes to the "vscode-theme-manager" extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- 🌅 **Sunrise/Sunset Mode**: Automatic theme switching based on natural light cycles
  - Precise astronomical calculations using solar-calc library
  - Support for major cities worldwide (Beijing, New York, London, Tokyo, etc.)
  - Automatic location detection and city resolution
  - Polar condition handling with intelligent fallback to time mode
  - Daily recalculation for seasonal accuracy

- 🔍 **Advanced Logging System**: Comprehensive English-only logging
  - Multiple log levels: DEBUG, INFO, WARN, ERROR
  - Environment-aware logging (development vs. production)
  - Structured logging with consistent formatting
  - Category-based organization (ThemeManager, SunTimes, Config, Logger)
  - Performance optimized with minimal overhead

- 🧪 **Comprehensive Testing Framework**: Migration to Vitest
  - Fast unit testing with native ES modules
  - Interactive test UI for development
  - Code coverage reporting (>90% target)
  - Watch mode for continuous testing
  - Modern testing APIs with TypeScript support
  - 31 comprehensive test cases covering all modules

- 📊 **Enhanced Status Bar Integration**: Multiple display formats
  - Icon-only mode for minimal UI
  - Theme name display
  - Full information mode with next switch time
  - Real-time status updates
  - Click-to-toggle functionality

- 📈 **Theme History Tracking**: Complete switching history
  - Record all theme switches (manual and automatic)
  - Timestamp and reason tracking
  - History viewing and analysis
  - Debugging and troubleshooting support

- 🌍 **Geographic Location Support**: Worldwide city database
  - 20+ major cities with precise coordinates
  - Automatic timezone detection
  - City name resolution and validation
  - Fallback mechanisms for unsupported locations

- ⚙️ **Enhanced Configuration Management**: Improved settings
  - Auto-switch mode selection (time vs. sunrise-sunset)
  - UI customization options
  - Notification preferences
  - Configuration validation and error handling
  - Migration support for settings updates

### Changed
- 🔄 **Default Mode**: Changed from time-based to sunrise-sunset mode
- 🎯 **Auto-switch Default**: Now enabled by default for better user experience
- 📝 **Documentation**: Complete rewrite of all markdown documentation
  - Updated README.md with current features
  - Enhanced DEVELOPMENT.md with Vitest instructions
  - Comprehensive LOGGING.md documentation
  - Detailed troubleshooting guides

### Improved
- ⚡ **Performance**: Optimized theme switching and calculation algorithms
- 🛡️ **Error Handling**: Robust error handling with graceful fallbacks
- 🔧 **Developer Experience**: Enhanced debugging and development tools
- 📱 **User Interface**: Cleaner status bar and notification system
- 🧩 **Code Quality**: TypeScript strict mode and comprehensive testing

### Technical Details
- **Testing Framework**: Migrated from Mocha to Vitest
- **Dependencies**: Added solar-calc for astronomical calculations
- **Architecture**: Modular design with separated concerns
- **Logging**: Unified logger utility with environment detection
- **Configuration**: Type-safe configuration management
- **Build System**: Optimized compilation and packaging

### Developer Notes
- All code follows TypeScript strict mode
- Comprehensive test coverage with Vitest
- English-only codebase and documentation
- Modern ES2020+ syntax and features
- Performance-first design principles

---

## [1.0.0] - Initial Release

### Added
- ⏰ **Time-based Auto Switching**: Automatic theme switching based on configurable schedules
- 🎯 **Manual Control**: Quick toggle between light and dark themes
- ⚙️ **Flexible Configuration**: Customizable themes and switch times
- 📊 **Basic Status Bar**: Theme status display
- 🔧 **VS Code Integration**: Native VS Code extension with proper API usage

### Features
- Basic time-based theme switching
- Manual theme toggle command
- Configuration through VS Code settings
- Status bar integration
- Theme validation and error handling
