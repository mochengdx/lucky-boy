import { ControlBar, ResultModal, SettingSlider, SettingsModal, TopInfo } from "@lucky-boy/lottery-ui";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import type { LotteryTableConfig, User } from "./types";
import { useLotteryTableScene } from "./useLotteryTableScene";
import { FALLBACK_LOTTERY_TABLE_CONFIG, useLotteryTableStore } from "./useLotteryTableStore";

// EN: LotteryTable focuses on dense list rendering while leveraging lottery-ui controls for consistency.
// CN: LotteryTable 以高密度列表渲染为核心，并借助 lottery-ui 控件保持交互一致性。

interface LotteryTableProps {
  users: User[];
  config?: Partial<LotteryTableConfig>;
  onWinner?: (user: User) => void;
}

export const LotteryTable: React.FC<LotteryTableProps> = ({ users, config: propConfig, onWinner }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    setAllUsers,
    setVisibleUsers,
    updateConfig,
    setConfig,
    state,
    setState,
    setCurrentWinner,
    currentWinner,
    config,
    addWinner
  } = useLotteryTableStore();
  const { startSpin, stopSpin, resetView } = useLotteryTableScene(containerRef);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [autoRemaining, setAutoRemaining] = useState<number | null>(null);
  const autoTimeoutRef = useRef<any>(null);
  const autoIntervalRef = useRef<any>(null);

  // Sync props to store
  useEffect(() => {
    if (users) {
      setAllUsers(users);
      setVisibleUsers(users);
    }
  }, [users, setAllUsers, setVisibleUsers]);

  useEffect(() => {
    if (propConfig) {
      updateConfig(propConfig);
    }
  }, [propConfig, updateConfig]);

  // Handlers
  const handleStart = () => {
    const currentState = useLotteryTableStore.getState().state;
    if (currentState === "IDLE" || currentState === "RESULT") {
      setState("COUNTDOWN");
      setTimeout(() => {
        setState("SPINNING");
        startSpin();
      }, 500);
    }
  };

  const handlePause = () => {
    if (state === "SPINNING") {
      setState("PAUSED");
      // For marquee, we might just keep the loop running but not picking new randoms?
      // Or just stop the loop.
      // Since useLotteryTableScene doesn't support pause explicitly yet
      // (it has stopSpin),
      // we might need to implement pause in scene.
      // For now, let's just assume pause is not fully supported in scene
      // or just does nothing visually but changes state.
      // Actually, let's just call stopSpin without callback? No, that picks a winner.
      // Let's just leave it as state change for now.
    } else if (state === "PAUSED") {
      setState("SPINNING");
      startSpin();
    }
  };

  const handleResume = () => {
    if (state === "PAUSED") {
      setState("SPINNING");
      startSpin();
    }
  };

  const handleStop = () => {
    if (state !== "SPINNING") return;
    setState("STOPPING");
    stopSpin((winner) => {
      setState("RESULT");
      setCurrentWinner(winner);
      addWinner(winner);
      setModalOpen(true);
      if (onWinner) onWinner(winner);

      // Auto start next round logic
      if (config.autoStartNextRound) {
        if (autoTimeoutRef.current) clearTimeout(autoTimeoutRef.current);
        if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);

        let remaining = config.autoStartDelay / 1000;
        setAutoRemaining(remaining);

        autoIntervalRef.current = setInterval(() => {
          remaining -= 1;
          setAutoRemaining(remaining >= 0 ? remaining : 0);
        }, 1000);

        autoTimeoutRef.current = setTimeout(() => {
          handleManualStartNextRound();
        }, config.autoStartDelay);
      }
    });
  };

  // Auto stop logic
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (state === "SPINNING") {
      timer = setTimeout(() => {
        if (useLotteryTableStore.getState().state === "SPINNING") {
          handleStop();
        }
      }, config.spinDuration);
    }
    return () => clearTimeout(timer);
  }, [state, config.spinDuration]);

  const handleManualStartNextRound = () => {
    if (autoTimeoutRef.current) clearTimeout(autoTimeoutRef.current);
    if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);
    setAutoRemaining(null);
    setModalOpen(false);
    resetView();

    // Wait for resetView animation (1500ms) before starting
    setTimeout(() => {
      handleStart();
    }, 1600);
  };

  const handleCloseModal = (autoStart: boolean) => {
    if (autoTimeoutRef.current) clearTimeout(autoTimeoutRef.current);
    if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);
    setAutoRemaining(null);
    setModalOpen(false);

    if (autoStart) {
      handleManualStartNextRound();
    } else {
      resetView();
    }
  };
  const handleSaveSettings = (newConfig: Partial<LotteryTableConfig>) => {
    updateConfig(newConfig);
    // setSettingsOpen(false); // SettingsModal usually stays open or closes itself?
    // Looking at SettingsModal usage in PlanetStar, it doesn't close automatically on update.
  };

  const handleResetConfig = () => {
    setConfig(FALLBACK_LOTTERY_TABLE_CONFIG);
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#050510" }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

      {/* UI Layer */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 24
        }}
      >
        {/* Top Info */}
        <div style={{ pointerEvents: "auto" }}>
          <TopInfo state={state} config={config} />
        </div>

        {/* Control Bar */}
        <div style={{ pointerEvents: "auto", display: "flex", justifyContent: "center" }}>
          <ControlBar
            state={state}
            text={config.text}
            onStart={handleStart}
            onPause={handlePause}
            onResume={handleResume}
            onStop={handleStop}
            onResetView={resetView}
            onOpenSettings={() => setSettingsOpen(true)}
            onToggleFullscreen={handleToggleFullscreen}
            showTools={config.showTools}
          />
        </div>
      </div>

      {/* Modals */}
      {modalOpen && currentWinner && (
        <ResultModal
          winner={currentWinner}
          autoNextCount={autoRemaining}
          text={config.text}
          showResultAutoButton={config.showResultAutoButton}
          showResultNextButton={config.showResultNextButton}
          onClose={handleCloseModal}
          onAutoStart={handleManualStartNextRound}
          onNext={handleManualStartNextRound}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          config={config}
          onUpdateConfig={handleSaveSettings}
          onClose={() => setSettingsOpen(false)}
          onReset={handleResetConfig}
          renderExtra={(cfg, update) => (
            <SettingSlider
              label="表格列数 (0=自动)"
              value={cfg.tableColumns}
              min={0}
              max={30}
              step={1}
              onChange={(v) => update({ tableColumns: v })}
            />
          )}
        />
      )}
    </div>
  );
};
