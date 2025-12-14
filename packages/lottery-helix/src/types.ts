import type { BaseLotteryConfig, LotteryState, LotteryTextConfig, User } from "@lucky-boy/lottery-ui";
import type * as THREE from "three";

export type { User };

// 运行状态枚举 / State Enum
export type LotteryHelixState = LotteryState;

export interface LotteryHelixTextConfig extends LotteryTextConfig {
  [key: string]: any;
}

// 配置接口 / Configuration Interface
// Defines all customizable parameters for the lottery system.
// 定义抽奖系统的所有可配置参数。
export interface LotteryHelixConfig extends BaseLotteryConfig {
  text: LotteryHelixTextConfig;
  radius: number; // Radius of the helix / 螺旋半径
  height: number; // Height of the helix / 螺旋高度
  turns: number; // Number of turns / 旋转圈数
  cardWidth: number; // Width of each card / 卡片宽度
  cardHeight: number; // Height of each card / 卡片高度
  totalUsers: number; // Total expected users (for simulation) / 总预期用户数（用于模拟）
  particleSpeedMax: number; // Max speed of particles / 粒子最大速度
}

export interface LotteryHelixStoreState {
  state: LotteryHelixState;
  setState: (s: LotteryHelixState) => void;

  config: LotteryHelixConfig;
  setConfig: (c: LotteryHelixConfig) => void;
  updateConfig: (c: Partial<LotteryHelixConfig>) => void;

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
