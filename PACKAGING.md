# VS Code Theme Manager - 打包指南

## 本地打包插件

本项目已配置好本地打包功能，可以将插件打包成 `.vsix` 文件用于分发或安装。

### 前提条件

- 确保已安装 Node.js 和 pnpm
- 项目依赖已安装：`pnpm install`

### 打包命令

```bash
# 打包插件
pnpm run package-extension
```

这个命令会：
1. 使用 webpack 编译 TypeScript 代码到 `dist/` 目录
2. 使用 vsce 将项目打包成 `.vsix` 文件

### 打包输出

成功打包后，会在项目根目录生成：
- `vscode-theme-manager-0.0.1.vsix` - 可安装的插件包

### 安装打包的插件

1. 在 VS Code 中打开命令面板 (`Cmd+Shift+P` 或 `Ctrl+Shift+P`)
2. 运行命令：`Extensions: Install from VSIX...`
3. 选择生成的 `.vsix` 文件

### 其他有用的命令

```bash
# 仅编译代码（不打包）
pnpm run package

# 开发模式（监听文件变化）
pnpm run dev

# 运行测试
pnpm test

# 代码检查
pnpm run lint
```

### 注意事项

- 打包前建议运行 `pnpm run check` 确保代码质量
- 生成的 `.vsix` 文件包含了所有必要的依赖
- 打包过程中可能会提示缺少 repository 和 LICENSE 文件，这是正常的警告