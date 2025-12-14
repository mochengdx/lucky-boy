# @lucky-boy/lottery-ui

> Lottery UI 提供 Lucky Boy 全系列抽奖场景共用的 UI 组件、类型与工具函数。

## 功能亮点
- 封装控制栏、结果弹窗、设置抽屉等核心交互；
- 提供类型安全的配置接口，与各场景共享；
- TypeScript 优先设计，提供完整类型声明。

## 安装
```bash
pnpm add @lucky-boy/lottery-ui
```

## 快速上手
```tsx
import { ControlBar, ResultModal, SettingsModal, TopInfo } from "@lucky-boy/lottery-ui";

export function LotteryUIDemo() {
  return (
    <>
      <TopInfo prizeName="特等奖" subtitle="今晚的幸运时刻" />
      <ControlBar state="IDLE" onToggleLottery={() => {}} onToggleSettings={() => {}} onShuffleUsers={() => {}} />
      <ResultModal open winners={[{ id: 1, name: "Alice" }]} onClose={() => {}} />
      <SettingsModal open config={{}} onClose={() => {}} onApply={() => {}} />
    </>
  );
}
```

## 关联包
- `@lucky-boy/lottery-mars`
- `@lucky-boy/lottery-helix`
- `@lucky-boy/lottery-grid`
- `@lucky-boy/lottery-table`

## 本地开发
```bash
pnpm install
pnpm run build
```

## 许可证
MIT
