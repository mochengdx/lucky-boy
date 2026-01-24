import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { LotteryTableConfig, LotteryTableStoreState } from "./types";

export const FALLBACK_LOTTERY_TABLE_CONFIG: LotteryTableConfig = {
  text: {
    title: "Lottery Table",
    subTitle: "Lucky Draw",
    statusIdle: "Ready",
    statusCountdown: "Starting...",
    statusSpinning: "Spinning...",
    statusPaused: "Paused",
    statusStopping: "Stopping...",
    statusResult: "Winner",
    btnStart: "Start",
    btnStarting: "...",
    btnPause: "Pause",
    btnResume: "Resume",
    btnStop: "Stop",
    modalTag: "Winner",
    modalTitle: "Congratulations",
    modalSubTitle: "Lucky Draw",
    modalMessage: "Please contact staff",
    btnAutoStart: "Auto Start",
    btnWait: "Wait",
    btnNext: "Next",
    msgDemoData: "Demo Data"
  },
  cardCount: 100,
  cardWidth: 140,
  cardHeight: 180,
  tableColumns: 12, // 0 = Auto
  spinSpeedMax: 0.1,
  autoStartNextRound: false,
  autoStartDelay: 3000,
  spinDuration: 5000,
  totalUsers: 200,
  swapInterval: 3000,
  swapCount: 5,
  particleCount: 1000,
  particleSpeedMax: 0.5,
  cardScale: 1,
  avatarSize: 0.5,
  nicknameLimit: 8,
  nicknameFontSize: 24,
  showTools: true,
  showHelper: false,
  bgmUrl: "",
  loopBgm: true,
  atmosphereUrl: "",
  remoteUsersUrl: "",
  showResultAutoButton: true,
  showResultNextButton: true,
  allowInteraction: true
};

export const useLotteryTableStore = create<LotteryTableStoreState>()(
  persist(
    (set, get) => ({
      state: "IDLE",
      setState: (s) => set({ state: s }),

      config: FALLBACK_LOTTERY_TABLE_CONFIG,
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
        cache.set(id, tex);
        // No need to trigger re-render for cache updates usually, but if needed:
        // set({ textureCache: new Map(cache) });
      },
      clearTextureCache: () => {
        get().textureCache.forEach((t) => t.dispose());
        set({ textureCache: new Map() });
      },

      currentWinner: null,
      setCurrentWinner: (user) => set({ currentWinner: user }),

      winners: [],
      setWinners: (winners) => set({ winners }),
      addWinner: (user) => set((state) => ({ winners: [user, ...state.winners] })),
      clearWinners: () => set({ winners: [] }),

      rotateUsers: (count) =>
        set((state) => {
          if (state.allUsers.length <= state.config.cardCount) return {};

          // Move first 'count' users to the end
          const toMove = state.allUsers.slice(0, count);
          const remaining = state.allUsers.slice(count);
          const newAllUsers = [...remaining, ...toMove];

          // Update visible users
          // Note: visibleUsers is usually just the first N of allUsers, but let's be explicit
          // The scene will re-render based on visibleUsers change
          // We need to make sure we take enough users to fill the grid
          // The grid size might be dynamic, but let's assume cardCount is the target
          // Actually, the scene logic slices visibleUsers based on cardCount or layout.
          // So we just need to update visibleUsers to be the new top N.
          // Wait, if visibleUsers is a subset, we should just update allUsers and let the component derive visible?
          // But the store has 'visibleUsers'. Let's update it.

          // However, we need to know how many to show.
          // If we just update allUsers, does visibleUsers update automatically? No.
          // We should update visibleUsers to be the first N of the new allUsers.
          // But N depends on the layout logic which is in the Scene...
          // Let's just set visibleUsers to allUsers (or a large chunk) and let the Scene slice it?
          // The Scene does: const displayUsers = visibleUsers.slice(0, displayCount);
          // So it is safe to set visibleUsers to newAllUsers.

          return {
            allUsers: newAllUsers,
            visibleUsers: newAllUsers // Scene will slice what it needs
          };
        })
    }),
    {
      name: "lottery-table-storage-v3",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ config: state.config }),
      merge: (persistedState, currentState) => {
        const typedPersisted = persistedState as LotteryTableStoreState;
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
