import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { LotteryGridConfig, LotteryGridStoreState } from "./types";

export const FALLBACK_LOTTERY_GRID_CONFIG: LotteryGridConfig = {
  text: {
    title: "2026年会",
    subTitle: "",
    statusIdle: "就绪 (IDLE)",
    statusCountdown: "启动中...",
    statusSpinning: "展示进行中...",
    statusPaused: "已暂停",
    statusStopping: "抽奖中...",
    statusResult: "中奖结果",
    btnStart: "开始抽奖",
    btnStarting: "启动中...",
    btnPause: "暂停",
    btnResume: "继续",
    btnStop: "停止",
    modalTag: "中奖者",
    modalTitle: "恭喜中奖",
    modalSubTitle: "2026年会盛典",
    modalMessage: "凭此截图联系工作人员兑奖",
    btnAutoStart: "自动开始",
    btnWait: "稍后",
    btnNext: "下一轮",
    msgDemoData: "当前为演示数据"
  },

  // Grid specific defaults
  gridColumns: 10,
  gridGapX: 20,
  gridGapY: 20,

  cardWidth: 140,
  cardHeight: 200,

  // Common defaults
  cardCount: 100, // Will be calculated based on users or grid size
  spinSpeedMax: 0.1,
  autoStartNextRound: false,
  autoStartDelay: 3000,
  spinDuration: 5000,
  totalUsers: 200,
  swapInterval: 2000,
  swapCount: 5,
  particleCount: 500,
  particleSpeedMax: 0.2,
  cardScale: 1.0,
  avatarSize: 1.0,
  nicknameLimit: 6,
  nicknameFontSize: 32,
  showTools: true,
  showHelper: true,
  bgmUrl: "",
  loopBgm: true,
  atmosphereUrl: "",
  remoteUsersUrl: "",
  showResultAutoButton: true,
  showResultNextButton: true,
  allowInteraction: true
};

export const useLotteryGridStore = create<LotteryGridStoreState>()(
  persist(
    (set, get) => ({
      state: "IDLE",
      setState: (s) => set({ state: s }),

      config: FALLBACK_LOTTERY_GRID_CONFIG,
      setConfig: (c) => set({ config: c }),
      updateConfig: (c) =>
        set((prev) => ({
          config: {
            ...prev.config,
            ...c,
            text: {
              ...prev.config.text,
              ...(c.text || {})
            }
          }
        })),

      allUsers: [],
      visibleUsers: [],
      setAllUsers: (users) => set({ allUsers: users }),
      setVisibleUsers: (users) => set({ visibleUsers: users }),

      textureCache: new Map(),
      getCachedTexture: (id) => get().textureCache.get(id),
      setCachedTexture: (id, tex) =>
        set((prev) => {
          const newCache = new Map(prev.textureCache);
          newCache.set(id, tex);
          return { textureCache: newCache };
        }),
      clearTextureCache: () => set({ textureCache: new Map() }),

      currentWinner: null,
      setCurrentWinner: (user) => set({ currentWinner: user })
    }),
    {
      name: "lottery-grid-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ config: state.config }),
      merge: (persistedState, currentState) => {
        const typedPersisted = persistedState as LotteryGridStoreState;
        return {
          ...currentState,
          config: {
            ...currentState.config,
            ...(typedPersisted.config || {}),
            text: {
              ...currentState.config.text,
              ...(typedPersisted.config?.text || {})
            }
          }
        };
      }
    }
  )
);
