# @lucky-boy/lottery-table

> Lottery Table 面向高密度名单展示，为现场抽奖提供清晰的表格视图，并兼容 lottery-ui 控件。

## 功能亮点
- 虚拟化行更新，搭配自动滚动，保证视线跟随中奖者；
- 内建获奖记录列表，支持撤销、清空等操作；
- 沿用统一的结果弹窗、控制栏与设置抽屉。

## 安装
```bash
pnpm add @lucky-boy/lottery-table
# 需要搭配的 peer 依赖
pnpm add react react-dom
```

## 快速上手
```tsx
import { LotteryTable } from "@lucky-boy/lottery-table";
import type { LotteryTableConfig, User } from "@lucky-boy/lottery-table";

const users: User[] = Array.from({ length: 300 }, (_, i) => ({
  id: `user-${i}`,
  name: `员工 ${i + 1}`
}));

const config: Partial<LotteryTableConfig> = {
  tableColumns: 4,
  backgroundImageUrl: "/assets/table-bg.png"
};

export function LotteryTableDemo() {
  return <LotteryTable users={users} config={config} onWinner={(user) => console.log(user)} />;
}
```

## 关键配置
| 字段 | 说明 |
| ---- | ---- |
| `tableColumns` | 表格展示的列数 |
| `backgroundImageUrl` | 背景图地址 |
| `loopBgm` | 背景音乐是否循环播放 |
| `autoStartNextRound` | 展示结果后是否自动开始下一轮 |

## 本地开发
```bash
pnpm install
pnpm run build
```

## 许可证
MIT
