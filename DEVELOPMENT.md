# VS Code Theme Manager - Development Guide

本文档提供了VS Code主题管理插件的开发指南，包括项目结构、开发流程和测试方法。

## 📁 项目结构

```
vscode-theme-manager/
├── .vscode/                 # VS Code配置文件
│   ├── extensions.json      # 推荐的扩展
│   ├── launch.json          # 调试配置
│   ├── settings.json        # 项目设置
│   └── tasks.json           # 任务配置
├── src/                     # 源代码目录
│   ├── extension.ts         # 主要扩展文件
│   ├── utils/               # 工具模块
│   │   ├── themeManager.ts  # 核心主题管理逻辑
│   │   ├── config.ts        # 配置管理
│   │   ├── statusBar.ts     # 状态栏集成
│   │   ├── sunTimes.ts      # 日出日落计算
│   │   ├── logger.ts        # 统一日志系统
│   │   ├── systemTheme.ts   # 系统主题检测
│   │   └── cities.ts        # 城市坐标数据库
│   └── test/                # 测试文件
│       ├── extension.test.ts    # 扩展集成测试
│       ├── themeManager.test.ts # 主题管理单元测试
│       ├── config.test.ts       # 配置测试
│       └── logger.test.ts       # 日志测试
├── dist/                    # 编译输出目录
│   ├── extension.js         # 编译后的主文件
│   └── extension.js.map     # Source map文件
├── package.json             # 项目配置和依赖
├── tsconfig.json            # TypeScript配置
├── vitest.config.ts         # Vitest测试配置
├── webpack.config.js        # Webpack配置
├── README.md                # 用户文档
├── DEVELOPMENT.md           # 开发文档（本文件）
├── LOGGING.md               # 日志文档
└── CHANGELOG.md             # 版本历史
```

## 🚀 开发环境设置

### 前置要求

- Node.js 18.x 或更高版本
- VS Code 1.74.0 或更高版本
- pnpm 包管理器（推荐）或 npm
- Git

### 开发依赖

主要开发工具和框架：

- **TypeScript**: 类型安全的JavaScript开发
- **Vitest**: 快速单元测试框架
- **@vitest/ui**: 交互式测试UI
- **happy-dom**: 轻量级DOM实现用于测试
- **@types/vscode**: VS Code API类型定义

### 安装依赖

```bash
pnpm install
# 或
npm install
```

### 编译项目

```bash
# 一次性编译
pnpm run compile
# 或
npm run compile

# 监听模式编译
pnpm run watch
# 或
npm run watch
```

## 🔧 开发流程

### 1. 代码开发

主要的扩展逻辑在 `src/extension.ts` 文件中：

- `ThemeManager` 类：核心主题管理逻辑
- `activate()` 函数：扩展激活时的初始化
- `deactivate()` 函数：扩展停用时的清理

### 2. 调试扩展

1. 在VS Code中打开项目
2. 按 `F5` 或运行 "Run Extension" 调试配置
3. 这将打开一个新的VS Code窗口（Extension Development Host）
4. 在新窗口中测试扩展功能

### 3. 测试

#### 运行所有测试
```bash
pnpm test
# 或
npm test
```

#### 监听模式
```bash
pnpm test:watch
# 或
npm run test:watch
```

#### 测试覆盖率
```bash
pnpm test:coverage
# 或
npm run test:coverage
```

#### 交互式测试UI
```bash
pnpm test:ui
# 或
npm run test:ui
```

### 4. 代码质量检查

```bash
# 类型检查
pnpm run check

# 代码检查（如果配置）
pnpm run lint
```

## 🧪 测试指南

### 测试框架

我们使用 **Vitest** 进行全面测试，具有以下优势：
- ⚡ 原生ES模块快速执行
- 🔍 内置代码覆盖率
- 🎯 开发监听模式
- 🖥️ 交互式测试UI
- 🧪 现代测试API与TypeScript支持

### 测试结构

```
src/test/
├── extension.test.ts     # 主扩展集成测试
├── config.test.ts        # 配置管理测试
├── logger.test.ts        # 日志系统测试
└── themeManager.test.ts  # 核心主题管理测试
```

### 手动测试步骤

1. **日出日落模式**：
   - 测试不同城市
   - 验证极地条件处理
   - 检查每日重新计算

2. **基于时间的切换**：
   - 设置切换时间接近当前时间
   - 验证主题自动切换
   - 测试边界情况（午夜跨越）

3. **手动切换**：
   - 使用命令面板：`Theme Manager: Toggle Theme`
   - 验证主题立即切换
   - 检查状态栏更新

4. **配置更改**：
   - 在VS Code首选项中修改设置
   - 验证更改立即生效
   - 测试无效配置

5. **日志验证**：
   - 打开开发者工具（`Help > Toggle Developer Tools`）
   - 检查控制台中的正确日志级别
   - 验证仅英文日志消息

### 自动化测试

#### 运行测试
```bash
# 运行所有测试
pnpm test

# 开发监听模式
pnpm test:watch

# 生成覆盖率报告
pnpm test:coverage

# 打开交互式测试UI
pnpm test:ui
```

#### 测试覆盖率目标
- **语句**: > 90%
- **分支**: > 85%
- **函数**: > 90%
- **行数**: > 90%

#### 编写测试

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { logger } from '../utils/logger'

describe('Logger', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should log debug messages in development', () => {
    const consoleSpy = vi.spyOn(console, 'log')
    logger.debug('Test message')
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('[DEBUG]'),
      expect.stringContaining('Test message')
    )
  })
})
```

## 📦 打包和发布

### 发布前检查清单

1. **运行完整测试套件**：
   ```bash
   pnpm test
   pnpm test:coverage
   ```

2. **类型检查**：
   ```bash
   pnpm run check
   ```

3. **生产环境构建**：
   ```bash
   pnpm run compile
   ```

4. **更新文档**：
   - 使用新功能更新 `CHANGELOG.md`
   - 验证 `README.md` 反映当前功能
   - 检查所有markdown文件的准确性

5. **版本升级**：
   ```bash
   npm version patch|minor|major
   ```

### 创建VSIX包

```bash
# 安装vsce工具
npm install -g @vscode/vsce

# 打包扩展
vsce package
```

### 发布到VS Code Marketplace

```bash
# 从Azure DevOps获取个人访问令牌
# 登录vsce
vsce login <publisher-name>

# 发布
vsce publish
```

### 发布流程

1. 创建发布分支：`release/v1.x.x`
2. 更新 `package.json` 中的版本
3. 更新 `CHANGELOG.md`
4. 运行完整测试套件
5. 创建拉取请求到主分支
6. 合并后，标记发布
7. 发布到marketplace

## 🔍 调试技巧

### 1. 使用VS Code调试器

- 在代码中设置断点
- 使用F5启动调试会话
- 在Extension Development Host中触发功能
- 检查变量值和执行流程

### 2. 启用详细日志

1. 打开VS Code开发者工具：`Help > Toggle Developer Tools`
2. 在Console标签页中查看日志输出
3. 查找以下前缀的日志消息：
   - `[ThemeManager]` - 主题管理相关
   - `[SunTimes]` - 日出日落计算
   - `[Logger]` - 日志系统
   - `[Config]` - 配置管理

### 3. 日志级别

- **DEBUG**: 详细的调试信息（仅开发环境）
- **INFO**: 一般信息（主题切换、配置更改）
- **WARN**: 警告信息（回退操作、配置问题）
- **ERROR**: 错误信息（主题应用失败、API错误）

### 4. 配置调试

```typescript
// 检查配置值
const config = vscode.workspace.getConfiguration('themeManager');
console.log('Current config:', config);

// 使用统一日志系统
import { logger } from './utils/logger';
logger.debug('Debug info:', variable);
logger.info('Configuration loaded:', config);
```

## 🎯 常见问题

### 常见问题排查

1. **主题未切换**：
   - 检查配置的主题是否已安装
   - 确认自动切换是否已启用
   - 查看控制台是否有错误信息
   - 验证主题名称是否正确

2. **日出日落计算错误**：
   - 检查网络连接（位置检测需要）
   - 验证城市名称是否支持
   - 查看极地条件警告
   - 确认时区设置正确

3. **时间模式问题**：
   - 验证系统时间是否正确
   - 检查时区设置
   - 确认切换时间格式是否正确（HH:MM）
   - 测试午夜跨越情况

4. **状态栏不显示**：
   - 确认 `themeManager.ui.showStatusBar` 设置
   - 检查是否有其他扩展冲突
   - 重启VS Code
   - 验证扩展是否正确加载

5. **位置检测失败**：
   - 检查网络连接
   - 手动设置城市名称
   - 查看控制台中的位置相关错误

### Q: 扩展没有激活？
A: 检查 `package.json` 中的 `activationEvents` 配置，确保扩展在正确的时机激活。

### Q: 命令没有注册？
A: 确保 `package.json` 中的 `contributes.commands` 与代码中的命令ID匹配。

### Q: 配置不生效？
A: 检查配置的作用域（Global vs Workspace）和配置键名是否正确。

### Q: 主题切换失败？
A: 确保主题名称正确，并且主题已安装在VS Code中。

## 🚀 扩展功能

### 已完成 ✅
- [x] 基于地理位置的日出日落计算
- [x] 高级日志系统
- [x] Vitest测试框架
- [x] 状态栏集成多种显示格式
- [x] 主题历史记录
- [x] 城市坐标数据库
- [x] 极地条件处理

### 短期目标 🔄
- [ ] 多主题配置文件和预设
- [ ] 自定义切换动画和过渡效果
- [ ] 工作区特定主题配置
- [ ] 高级调度（工作日/周末、季节调整）

### 长期目标 🎯
- [ ] 与天气数据集成的云感知切换
- [ ] 基于机器学习的主题推荐
- [ ] 跨设备主题同步
- [ ] 主题市场集成
- [ ] 自定义主题生成器

## 🤝 贡献指南

### 提交代码

1. Fork项目
2. 创建功能分支：`git checkout -b feature/amazing-feature`
3. 安装依赖：`pnpm install`
4. 进行更改并添加测试
5. 运行测试：`pnpm test`
6. 运行类型检查：`pnpm run check`
7. 提交更改：`git commit -m 'Add amazing feature'`
8. 推送到分支：`git push origin feature/amazing-feature`
9. 创建Pull Request

### 代码规范

- **TypeScript**: 使用严格的类型检查
- **测试**: 为新功能添加测试用例
- **日志**: 使用统一的日志系统，仅英文消息
- **文档**: 更新相关的markdown文档
- **提交**: 使用清晰的提交消息
- **覆盖率**: 保持测试覆盖率 > 90%

### Pull Request检查清单

- [ ] 所有测试通过
- [ ] 代码覆盖率满足要求
- [ ] TypeScript类型检查通过
- [ ] 更新了相关文档
- [ ] 添加了适当的日志记录
- [ ] 遵循现有代码风格
- [ ] 包含必要的测试用例

## 📚 相关资源

### 官方文档
- [VS Code Extension API](https://code.visualstudio.com/api)
- [VS Code Extension Guidelines](https://code.visualstudio.com/api/references/extension-guidelines)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Node.js Documentation](https://nodejs.org/docs/)

### 测试和工具
- [Vitest Documentation](https://vitest.dev/)
- [Happy DOM](https://github.com/capricorn86/happy-dom)
- [VS Code Testing](https://code.visualstudio.com/api/working-with-extensions/testing-extension)

### 天文计算
- [Solar Calculator Library](https://www.npmjs.com/package/solar-calc)
- [Sunrise/Sunset Algorithms](https://en.wikipedia.org/wiki/Sunrise_equation)

## ❓ 常见问题

### Q: 如何添加新的主题切换模式？
A: 
1. 在 `src/utils/themeManager.ts` 中添加新的计算逻辑
2. 在 `package.json` 的配置中添加相应选项
3. 更新类型定义和测试用例
4. 添加相应的日志记录

### Q: 如何支持新的城市？
A: 在 `src/utils/cities.ts` 中的城市数据库中添加城市坐标信息，格式为：
```typescript
'城市名': { lat: 纬度, lng: 经度 }
```

### Q: 如何调试扩展？
A: 
1. 使用F5启动调试会话
2. 在Extension Development Host中测试功能
3. 打开开发者工具查看日志
4. 使用断点调试TypeScript代码

### Q: 如何运行特定的测试？
A: 
```bash
# 运行特定测试文件
pnpm test logger.test.ts

# 运行特定测试用例
pnpm test -t "should log debug messages"

# 使用交互式UI
pnpm test:ui
```

### Q: 如何查看测试覆盖率？
A: 
```bash
pnpm test:coverage
# 然后打开 coverage/index.html 查看详细报告
```

---

**Happy coding! 🎨**
