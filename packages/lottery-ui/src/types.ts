import type * as THREE from "three";

// 用户数据接口 / User Data Interface
export interface User {
  id: string;
  name: string;
  avatarUrl: string;
}

// 运行状态枚举 / State Enum
export type LotteryState = "IDLE" | "COUNTDOWN" | "SPINNING" | "PAUSED" | "STOPPING" | "RESULT";

// 文本配置接口 / Text Configuration Interface
export interface LotteryTextConfig {
  // TopInfo
  title: string;
  subTitle: string;
  statusIdle: string;
  statusCountdown: string;
  statusSpinning: string;
  statusPaused: string;
  statusStopping: string;
  statusResult: string;

  // ControlBar
  btnStart: string;
  btnStarting: string;
  btnPause: string;
  btnResume: string;
  btnStop: string;

  // ResultModal
  modalTag: string;
  modalTitle: string;
  modalSubTitle: string;
  modalMessage: string;
  btnAutoStart: string;
  btnWait: string;
  btnNext: string;

  // Messages
  msgDemoData: string;
}

// 基础配置接口 / Base Configuration Interface
export interface BaseLotteryConfig {
  text: LotteryTextConfig;
  cardCount: number;
  cardWidth: number;
  cardHeight: number;
  spinSpeedMax: number;
  autoStartNextRound: boolean;
  autoStartDelay: number;
  spinDuration: number;
  totalUsers: number;
  swapInterval: number;
  swapCount: number;
  particleCount: number;
  particleSpeedMax: number;
  cardScale: number;
  avatarSize: number;
  nicknameLimit: number;
  nicknameFontSize: number;
  showTools: boolean;
  showHelper: boolean;
  bgmUrl: string;
  loopBgm: boolean;
  atmosphereUrl: string;
  remoteUsersUrl: string;
  showResultAutoButton: boolean;
  showResultNextButton: boolean;
  allowInteraction: boolean;
  backgroundImageUrl?: string;
  backgroundColor?: string;
}

// 基础状态管理接口 / Base Store State Interface
export interface BaseLotteryStoreState<TConfig extends BaseLotteryConfig = BaseLotteryConfig> {
  state: LotteryState;
  setState: (s: LotteryState) => void;

  config: TConfig;
  setConfig: (c: TConfig) => void;
  updateConfig: (c: Partial<TConfig>) => void;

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
