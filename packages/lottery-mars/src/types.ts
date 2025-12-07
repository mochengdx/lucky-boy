import { BaseLotteryConfig, LotteryState, User } from "@lucky-boy/lottery";
import * as THREE from "three";

export type { User };

// 运行状态枚举 / State Enum
export type PlanetStarState = LotteryState;

export interface PlanetStarTextConfig extends BaseLotteryConfig["text"] {
  // Add any extra text fields here if needed
}

// 配置接口 / Configuration Interface
// Defines all customizable parameters for the lottery system.
// 定义抽奖系统的所有可配置参数。
export interface PlanetStarConfig extends BaseLotteryConfig {
  text: PlanetStarTextConfig;
  radius: number; // Radius of the planet / 星球半径
  cardWidth: number; // Width of each card / 卡片宽度
  cardHeight: number; // Height of each card / 卡片高度
  totalUsers: number; // Total expected users (for simulation) / 总预期用户数（用于模拟）
  particleSpeedMax: number; // Max speed of particles / 粒子最大速度
}

export interface PlanetStarStoreState {
  state: PlanetStarState;
  setState: (s: PlanetStarState) => void;

  config: PlanetStarConfig;
  setConfig: (c: PlanetStarConfig) => void;
  updateConfig: (c: Partial<PlanetStarConfig>) => void;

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
