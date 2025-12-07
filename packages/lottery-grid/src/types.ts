import { BaseLotteryConfig, LotteryState, LotteryTextConfig, User } from "@lucky-boy/lottery";
import * as THREE from "three";

export type { User };

// 运行状态枚举 / State Enum
export type LotteryGridState = LotteryState;

export interface LotteryGridTextConfig extends LotteryTextConfig {
  // Add any extra text fields here if needed
}

// 配置接口 / Configuration Interface
export interface LotteryGridConfig extends BaseLotteryConfig {
  text: LotteryGridTextConfig;

  // Grid specific config
  gridColumns: number; // Number of columns in the grid / 网格列数
  gridGapX: number; // Horizontal gap between cards / 卡片水平间距
  gridGapY: number; // Vertical gap between cards / 卡片垂直间距

  cardWidth: number; // Width of each card / 卡片宽度
  cardHeight: number; // Height of each card / 卡片高度

  totalUsers: number; // Total expected users (for simulation) / 总预期用户数（用于模拟）
  particleSpeedMax: number; // Max speed of particles / 粒子最大速度
}

export interface LotteryGridStoreState {
  state: LotteryGridState;
  setState: (s: LotteryGridState) => void;

  config: LotteryGridConfig;
  setConfig: (c: LotteryGridConfig) => void;
  updateConfig: (c: Partial<LotteryGridConfig>) => void;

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
}
