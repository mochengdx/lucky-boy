import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { LotteryHelixConfig, LotteryHelixStoreState } from "./types";

export const FALLBACK_LOTTERY_HELIX_CONFIG: LotteryHelixConfig = {
  text: {
    title: "Lottery Helix",
    subTitle: "Showcase | Participants:",
    statusIdle: "Ready",
    statusCountdown: "Starting...",
    statusSpinning: "Showtime...",
    statusPaused: "Paused",
    statusStopping: "Focusing...",
    statusResult: "Result",
    btnStart: "Start",
    btnStarting: "Starting...",
    btnPause: "Pause",
    btnResume: "Resume",
    btnStop: "Stop",
    modalTag: "Lucky Draw",
    modalTitle: "Featured Creator",
    modalSubTitle: "Congratulations",
    modalMessage: "Thanks for being part of the show!",
    btnAutoStart: "Auto Start",
    btnWait: "Wait",
    btnNext: "Next Round",
    msgDemoData: "Currently using demo data"
  },
  cardCount: 180,
  radius: 300,
  height: 1200,
  turns: 4,
  cardWidth: 60,
  cardHeight: 35,
  spinSpeedMax: 0.08,
  autoStartNextRound: true,
  autoStartDelay: 2000,
  spinDuration: 3000,
  totalUsers: 1000,
  swapInterval: 5000,
  swapCount: 5,
  particleCount: 800,
  particleSpeedMax: 2,
  cardScale: 1.0,
  avatarSize: 0.6,
  nicknameLimit: 8,
  nicknameFontSize: 24,
  showTools: true,
  showHelper: true,
  bgmUrl: "",
  loopBgm: true,
  atmosphereUrl: "",
  remoteUsersUrl: "",
  showResultAutoButton: true,
  showResultNextButton: true,
  allowInteraction: true,
  backgroundImageUrl: "",
  backgroundColor: "#050510"
};

const cloneConfig = (config: LotteryHelixConfig): LotteryHelixConfig => ({
  ...config,
  text: { ...config.text }
});

export const useLotteryHelixStore = create<LotteryHelixStoreState>()(
  persist(
    (set, get) => ({
      state: "IDLE",
      setState: (s) => set({ state: s }),

      config: cloneConfig(FALLBACK_LOTTERY_HELIX_CONFIG),
      setConfig: (c) => set({ config: c }),
      updateConfig: (c) => set((state) => ({ config: { ...state.config, ...c } })),

      allUsers: [],
      visibleUsers: [],
      setAllUsers: (users) => set({ allUsers: users }),
      setVisibleUsers: (users) => set({ visibleUsers: users }),

      textureCache: new Map(),
      getCachedTexture: (id) => get().textureCache.get(id),
      setCachedTexture: (id, tex) => {
        const cache = get().textureCache;
        if (!cache.has(id)) {
          cache.set(id, tex);
          // 简单的缓存清理策略：如果太大则清理一半 / Simple cache cleanup
          if (cache.size > 2000) {
            const keys = Array.from(cache.keys());
            for (let i = 0; i < 1000; i++) cache.delete(keys[i]);
          }
        }
      },
      clearTextureCache: () => {
        get().textureCache.forEach((t) => t.dispose());
        get().textureCache.clear();
      },

      currentWinner: null,
      setCurrentWinner: (user) => set({ currentWinner: user })
    }),
    {
      name: "lottery-helix-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ config: state.config }),
      merge: (persistedState, currentState) => {
        const typedPersisted = persistedState as LotteryHelixStoreState;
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
