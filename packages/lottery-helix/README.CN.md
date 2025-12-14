# @lucky-boy/lottery-helix

> Lottery Helix 以 DNA 螺旋造型展示抽奖名单，并使用 lottery-ui 提供的统一控制体验。

## 功能亮点
- 可调节螺旋半径、高度与圈数，塑造不同的 3D 视觉；
- 支持远程数据加载与纹理缓存，确保高并发场景流畅；
- 继续沿用统一的控制条、结果弹窗与设置抽屉。

## 安装
```bash
pnpm add @lucky-boy/lottery-helix
# 需要搭配的 peer 依赖
pnpm add three react react-dom
```

## 快速上手
```tsx
import { LotteryHelix } from "@lucky-boy/lottery-helix";
import type { LotteryHelixConfig, User } from "@lucky-boy/lottery-helix";

const users: User[] = [
  { id: "001", name: "Alice" },
  { id: "002", name: "Bob" }
];

const overrides: Partial<LotteryHelixConfig> = {
  radius: 15,
  height: 40,
  turns: 3
};

export function LotteryHelixDemo() {
  return <LotteryHelix users={users} {...overrides} />;
}
```

## 关键配置
| 字段 | 说明 |
| ---- | ---- |
| `radius` | 控制卡片距离中心轴的范围 |
| `height` | 螺旋纵向高度 |
| `turns` | 螺旋圈数 |
| `particleSpeedMax` | 背景粒子漂移速度上限 |

## 本地开发
```bash
pnpm install
pnpm run build
```

## 许可证
MIT
