import { useEffect, useRef, useState } from "react";
import ControlBar from "../LotteryPlanet/ControlBar";
import ResultModal from "../LotteryPlanet/ResultModal";
import StatusPanel from "../LotteryPlanet/StatusPanel";
import { usePlanetMapScene } from "./usePlanetMapScene";
import { generateUsers, usePlanetMapStore } from "./usePlanetMapStore";

export default function PlanetMap() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [autoRemaining, setAutoRemaining] = useState<number | null>(null);

  // Timers
  const autoTimeoutRef = useRef<number | null>(null);
  const autoIntervalRef = useRef<number | null>(null);
  const swapIntervalRef = useRef<number | null>(null);

  const CONFIG = {
    totalUsers: 2000,
    cardCount: 200,
    swapInterval: 6000,
    autoNextRoundDelay: 5000
  };

  const { allUsers, setAllUsers, setVisibleUsers, rotateUsers, state, setState, winners, setWinners } =
    usePlanetMapStore();

  // Init users
  useEffect(() => {
    if (allUsers.length === 0) {
      const users = generateUsers(CONFIG.totalUsers);
      setAllUsers(users);
      setVisibleUsers(users.slice(0, CONFIG.cardCount));
    }
  }, [allUsers, setAllUsers, setVisibleUsers]);

  // Scene Hook
  const scene = usePlanetMapScene(containerRef);

  // Swap Logic
  useEffect(() => {
    const startSwapping = () => {
      if (swapIntervalRef.current) clearInterval(swapIntervalRef.current);
      swapIntervalRef.current = window.setInterval(() => {
        // Only swap if not stopping/result
        // We need to check current state. Since this effect runs once (or when deps change),
        // we need access to current state.
        // Ideally we should use a ref for state or include state in deps but that would restart interval.
        // Let's use the store's getState if we were outside, but here we can use a ref for state.
        if (usePlanetMapStore.getState().state !== "STOPPING" && usePlanetMapStore.getState().state !== "RESULT") {
          rotateUsers(CONFIG.cardCount);
        }
      }, CONFIG.swapInterval);
    };

    startSwapping();
    return () => {
      if (swapIntervalRef.current) clearInterval(swapIntervalRef.current);
    };
  }, [rotateUsers]);

  // Handlers
  const handleStart = () => {
    if (state === "IDLE") {
      setState("COUNTDOWN");
      // Countdown UI logic
      let count = 3;
      const el = document.getElementById("pm-countdown");
      if (el) {
        el.classList.remove("hidden");
        el.textContent = String(count);
      }
      const t = setInterval(() => {
        count--;
        if (el) el.textContent = String(count);
        if (count <= 0) {
          clearInterval(t);
          if (el) el.classList.add("hidden");
          setState("SPINNING");
        }
      }, 800);
    }
  };

  const handlePauseToggle = () => {
    if (state === "SPINNING") {
      setState("PAUSED");
    } else if (state === "PAUSED") {
      setState("SPINNING");
    }
  };

  const handleStop = () => {
    if (state === "SPINNING" || state === "PAUSED") {
      setState("STOPPING");
      scene.stopLottery((winner) => {
        setWinners([winner]);
        setModalOpen(true);
        setState("RESULT");
        startAutoNextCountdown();
      });
    }
  };

  const handleResetView = () => {
    scene.resetCamera();
  };

  const startAutoNextCountdown = () => {
    if (autoTimeoutRef.current) clearTimeout(autoTimeoutRef.current);
    if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);

    let remaining = CONFIG.autoNextRoundDelay / 1000;
    setAutoRemaining(remaining);

    autoIntervalRef.current = window.setInterval(() => {
      remaining--;
      setAutoRemaining(remaining >= 0 ? remaining : 0);
      if (remaining < 0) {
        if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);
      }
    }, 1000);

    autoTimeoutRef.current = window.setTimeout(() => {
      handleManualStartNextRound();
    }, CONFIG.autoNextRoundDelay);
  };

  const handleManualStartNextRound = () => {
    closeResult(true);
  };

  const handleCloseModal = () => {
    closeResult(false);
  };

  const closeResult = (autoStart: boolean) => {
    if (autoTimeoutRef.current) clearTimeout(autoTimeoutRef.current);
    if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);
    setAutoRemaining(null);
    setModalOpen(false);

    // Reset state
    scene.resetCamera();
    setState("IDLE");

    // Wait a bit then start if auto
    setTimeout(() => {
      if (autoStart) {
        handleStart();
      }
    }, 300);
  };

  return (
    <div className="relative w-screen h-screen bg-[#050510] text-white font-sans">
      <div ref={containerRef} id="canvas-container" className="absolute inset-0" />

      <div id="ui-layer" className="absolute inset-0 z-10 pointer-events-none p-6 flex flex-col justify-between">
        {/* Top Bar */}
        <div className="flex justify-between items-start pointer-events-auto">
          <StatusPanel count={allUsers.length} stateLabel={state} />
          <div className="glass-panel p-2 rounded-lg flex gap-2 pointer-events-auto">
            <button className="p-2 hover:bg-white/10 rounded text-gray-300 text-xs">⚙️</button>
            <button
              className="p-2 hover:bg-white/10 rounded text-gray-300 text-xs"
              onClick={() => {
                if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
              }}
            >
              ⛶
            </button>
          </div>
        </div>

        {/* Countdown */}
        <div
          id="pm-countdown"
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-9xl font-black hidden neon-text"
        >
          3
        </div>

        {/* Bottom Control Bar */}
        <div className="flex justify-center items-end pb-8 pointer-events-auto">
          <ControlBar
            onStart={handleStart}
            onPauseToggle={handlePauseToggle}
            onStop={handleStop}
            onResetView={handleResetView}
          />
        </div>
      </div>

      <ResultModal
        open={modalOpen}
        winners={winners}
        autoRemaining={autoRemaining ?? undefined}
        onManualStart={handleManualStartNextRound}
        onManualClose={handleCloseModal}
      />
    </div>
  );
}
