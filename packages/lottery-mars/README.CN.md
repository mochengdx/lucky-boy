# @lucky-boy/lottery-mars

> Lottery Mars 是基于 Three.js 的 3D 抽奖场景，同时复用 lottery-ui 提供的控制面板与弹窗组件。

## 功能亮点
- 动态星球核心，粒子环绕与中奖高光切换；
- 背景图片叠加，可调节透明度以呈现品牌故事；
- 继承 lottery-ui 的快捷键与录屏能力，方便舞台控台操作。

## 安装
```bash
pnpm add @lucky-boy/lottery-mars
# 需要搭配的 peer 依赖
pnpm add three react react-dom
```

## 快速上手
```tsx
import { PlanetStar } from "@lucky-boy/lottery-mars";
import type { PlanetStarConfig, User } from "@lucky-boy/lottery-mars";

const users: User[] = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" }
];

const config: Partial<PlanetStarConfig> = {
  text: {
    title: "Lottery Mars",
    subtitle: "火星特别奖"
  },
  backgroundImageUrl: "/assets/mars-bg.png",
  radius: 28
};

export function LotteryMarsDemo() {
  return <PlanetStar users={users} config={config} />;
}
```

## 关键配置
| 字段 | 说明 |
| ---- | ---- |
| `radius` | 星球半径，控制卡片距离中心的范围 |
| `cardWidth` / `cardHeight` | 卡片牌面尺寸 |
| `particleSpeedMax` | 背景粒子漂移的最大速度 |
| `backgroundImageUrl` | 背景图地址，在 3D 渲染下方铺底 |

## 本地开发
```bash
pnpm install
pnpm run build
```

## 许可证
MIT
