# Lucky Boy

**Lucky Boy** 是一个基于 React、Three.js 和 Vite 构建的高性能交互式抽奖系统。它提供了多种酷炫的抽奖可视化模式，非常适合年会、活动和派对使用。

[English Documentation](./README.md)

## ✨ 特性

- **多种可视化模式**:
  - 🪐 **Mars (星球)**: 3D 星球旋转效果。
  - 🧬 **Helix (螺旋)**: 3D DNA 双螺旋效果。
  - ▦ **Grid (矩阵)**: 2D/3D 照片墙效果。
  - 📋 **Table (表格)**: 经典的表格视图，支持自动布局。
- **高度可定制**: 通过内置设置面板配置颜色、音频、文案和行为。
- **持久化存储**: 所有设置均保存在本地，刷新后自动恢复。
- **远程数据**: 支持从远程 JSON URL 加载用户名单。
- **交互性**: 支持手动控制旋转、速度和抽取。
- **实用工具**: 内置截图和屏幕录制功能。

## 📦 核心包

| 包名                       | 描述                                   |
| -------------------------- | -------------------------------------- |
| `@lucky-boy/lottery-ui`    | 核心共享 UI 组件、类型定义和工具函数。 |
| `@lucky-boy/lottery-mars`  | 3D 星球可视化组件。                    |
| `@lucky-boy/lottery-helix` | 3D 螺旋可视化组件。                    |
| `@lucky-boy/lottery-grid`  | 矩阵可视化组件。                       |
| `@lucky-boy/lottery-table` | 表格可视化组件。                       |
| `@lucky-boy/apps`          | 示例应用和演示。                       |

## 🚀 快速开始

### 前置要求

- Node.js (v16+)
- pnpm (v8+)

### 安装

```bash
pnpm install
```

### 运行演示

启动包含所有可视化模式的示例应用：

```bash
pnpm dev:apps
```

访问 `http://localhost:5173` (或终端显示的端口) 查看演示。

## 🛠 开发指南

### 构建

构建所有包：

```bash
pnpm build
```

构建特定包 (例如 lottery-table):

```bash
pnpm --filter @lucky-boy/lottery-table build
```

### 项目结构

```
lucky-boy/
├── apps/               # 示例应用
├── packages/
│   ├── lottery/        # 核心共享组件
│   ├── lottery-mars/   # 星球可视化
│   ├── lottery-helix/  # 螺旋可视化
│   ├── lottery-grid/   # 矩阵可视化
│   └── lottery-table/  # 表格可视化
└── ...
```

## 📄 许可证

MIT
