# @lucky-boy/lottery-grid

> Lottery Grid 主打高密度卡片展示，适配大屏墙场景，并与 lottery-ui 控件无缝集成。

## 功能亮点
- 可配置网格列数、卡片间距与尺寸，快速适配不同分辨率；
- 支持远程用户数据加载、背景音乐与环境音效；
- 延续统一的控制栏、结果弹窗与快捷键。

## 安装
```bash
pnpm add @lucky-boy/lottery-grid
# 需要搭配的 peer 依赖
pnpm add three react react-dom
```

## 快速上手
```tsx
import { LotteryGrid } from "@lucky-boy/lottery-grid";
import type { LotteryGridConfig, User } from "@lucky-boy/lottery-grid";

const users: User[] = Array.from({ length: 60 }, (_, index) => ({
  id: index + 1,
  name: `嘉宾 ${index + 1}`
}));

const overrides: Partial<LotteryGridConfig> = {
  gridColumns: 12,
  gridGapX: 24,
  backgroundImageUrl: "/assets/grid-bg.png"
};

export function LotteryGridDemo() {
  return <LotteryGrid users={users} {...overrides} />;
}
```

## 关键配置
| 字段 | 说明 |
| ---- | ---- |
| `gridColumns` | 网格列数 |
| `gridGapX` / `gridGapY` | 卡片的水平 / 垂直间距 |
| `bgmUrl` / `atmosphereUrl` | 背景音乐与环境音效地址 |
| `autoStartNextRound` | 展示结果后是否自动开启下一轮 |

## 本地开发
```bash
pnpm install
pnpm run build
```

## 许可证
MIT
