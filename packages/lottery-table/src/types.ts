import { BaseLotteryConfig, LotteryState, LotteryTextConfig, User } from "@lucky-boy/lottery";
import * as THREE from "three";

export type { User };

// 运行状态枚举 / State Enum
export type LotteryTableState = LotteryState;

export interface LotteryTableTextConfig extends LotteryTextConfig {
  // Add any extra text fields here if needed
}

// 配置接口 / Configuration Interface
export interface LotteryTableConfig extends BaseLotteryConfig {
  text: LotteryTableTextConfig;

  // Table specific config
  tableColumns: number; // Number of columns in the table / 表格列数
  cardWidth: number; // Width of each card / 卡片宽度
  cardHeight: number; // Height of each card / 卡片高度

  totalUsers: number; // Total expected users (for simulation) / 总预期用户数（用于模拟）
}

export interface LotteryTableStoreState {
  state: LotteryTableState;
  setState: (s: LotteryTableState) => void;

  config: LotteryTableConfig;
  setConfig: (c: LotteryTableConfig) => void;
  updateConfig: (c: Partial<LotteryTableConfig>) => void;

  allUsers: User[];
  visibleUsers: User[];
  setAllUsers: (users: User[]) => void;
  setVisibleUsers: (users: User[]) => void;

  textureCache: Map<string, THREE.Texture>;
  getCachedTexture: (id: string) => THREE.Texture | undefined;
  setCachedTexture: (id: string, tex: THREE.Texture) => void;
  clearTextureCache: () => void;

  currentWinner: User | null;
  setCurrentWinner: (user: User | null) => void;

  winners: User[];
  setWinners: (winners: User[]) => void;
  addWinner: (user: User) => void;
  clearWinners: () => void;

  rotateUsers: (count: number) => void;
}
