import * as THREE from "three";

// 用户数据接口 / User Data Interface
export interface User {
  id: string;
  name: string;
  avatarUrl: string;
}

// 运行状态枚举 / State Enum
export type LotteryHelixState = "IDLE" | "COUNTDOWN" | "SPINNING" | "PAUSED" | "STOPPING" | "RESULT";

export interface LotteryHelixTextConfig {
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

// 配置接口 / Configuration Interface
// Defines all customizable parameters for the lottery system.
// 定义抽奖系统的所有可配置参数。
export interface LotteryHelixConfig {
  text: LotteryHelixTextConfig;
  cardCount: number; // Number of cards visible in the helix / 螺旋中可见的卡片数量
  radius: number; // Radius of the helix / 螺旋半径
  height: number; // Height of the helix / 螺旋高度
  turns: number; // Number of turns / 旋转圈数
  cardWidth: number; // Width of each card / 卡片宽度
  cardHeight: number; // Height of each card / 卡片高度
  spinSpeedMax: number; // Max rotation speed when spinning / 旋转时的最大速度
  autoStartNextRound: boolean; // Whether to auto-start next round / 是否自动开始下一轮
  autoStartDelay: number; // Delay before auto-start (ms) / 自动开始前的延迟（毫秒）
  spinDuration: number; // Duration of the spin (ms) / 旋转持续时间（毫秒）
  totalUsers: number; // Total expected users (for simulation) / 总预期用户数（用于模拟）
  swapInterval: number; // Interval for swapping cards (ms) / 卡片轮换间隔（毫秒）
  swapCount: number; // Number of cards to swap per interval / 每次轮换的卡片数量
  particleCount: number; // Number of background particles / 背景粒子数量
  particleSpeedMax: number; // Max speed of particles / 粒子最大速度
  cardScale: number; // Scale factor for cards / 卡片缩放因子
  avatarSize: number; // Relative size of avatar on card / 卡片上头像的相对大小
  nicknameLimit: number; // Max characters for nickname / 昵称最大字符数
  nicknameFontSize: number; // Font size for nickname / 昵称字体大小
  showTools: boolean; // Whether to show screenshot/record tools / 是否显示截图/录屏工具
  showHelper: boolean; // Whether to show helper hints / 是否显示快捷提示
  bgmUrl: string; // Background music URL / 背景音乐地址
  loopBgm: boolean; // Whether to loop background music / 背景音乐是否循环
  atmosphereUrl: string; // Atmosphere image URL / 氛围图地址
  remoteUsersUrl: string; // Remote users data URL / 远端用户数据地址
  showResultAutoButton: boolean; // Whether to show auto-start button in result modal
  showResultNextButton: boolean; // Whether to show next button in result modal
  allowInteraction: boolean; // Whether to allow manual interaction / 是否允许手动交互
  backgroundImageUrl?: string; // Background image URL / 背景图片地址
  backgroundColor?: string; // Background color / 背景颜色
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
