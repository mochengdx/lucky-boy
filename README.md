# Lucky Boy

**Lucky Boy** is a high-performance, interactive lottery system built with React, Three.js, and Vite. It provides multiple visualization modes for lucky draws, suitable for annual meetings, events, and parties.

[中文文档](./README.zh-CN.md)

## ✨ Features

- **Multiple Visualizations**:
  - 🪐 **Mars**: 3D Planet rotation effect.
  - 🧬 **Helix**: 3D DNA double helix effect.
  - ▦ **Grid**: 2D/3D Grid wall effect.
  - 📋 **Table**: Classic table view with auto-layout.
- **Highly Customizable**: Configure colors, audio, text, and behavior via a built-in settings panel.
- **Persistence**: All settings are saved locally and restored on reload.
- **Remote Data**: Support for loading user lists from remote JSON URLs.
- **Interactive**: Manual control over rotation, speed, and selection.
- **Tools**: Built-in support for screenshots and screen recording.

## 📦 Packages

| Package                    | Description                                      |
| -------------------------- | ------------------------------------------------ |
| `@lucky-boy/lottery-ui`    | Core shared UI components, types, and utilities. |
| `@lucky-boy/lottery-mars`  | 3D Planet visualization component.               |
| `@lucky-boy/lottery-helix` | 3D Helix visualization component.                |
| `@lucky-boy/lottery-grid`  | Grid visualization component.                    |
| `@lucky-boy/lottery-table` | Table visualization component.                   |
| `@lucky-boy/apps`          | Example applications and demos.                  |

## 🚀 Getting Started

### Prerequisites

- Node.js (v16+)
- pnpm (v8+)

### Installation

```bash
pnpm install
```

### Running Demos

To start the example application which showcases all visualization modes:

```bash
pnpm dev:apps
```

Visit `http://localhost:5173` (or the port shown in terminal) to view the demos.

## 🛠 Development

### Building Packages

To build all packages:

```bash
pnpm build
```

To build a specific package (e.g., lottery-table):

```bash
pnpm --filter @lucky-boy/lottery-table build
```

### Project Structure

```
lucky-boy/
├── apps/               # Example applications
├── packages/
│   ├── lottery/        # Shared core components
│   ├── lottery-mars/   # Planet visualization
│   ├── lottery-helix/  # Helix visualization
│   ├── lottery-grid/   # Grid visualization
│   └── lottery-table/  # Table visualization
└── ...
```

## 📄 License

MIT
