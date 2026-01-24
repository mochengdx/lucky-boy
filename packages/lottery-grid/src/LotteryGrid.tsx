import { ControlBar, ResultModal, SettingsModal, TopInfo } from "@lucky-boy/lottery-ui";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { LotteryGridConfig, User } from "./types";
import { useLotteryGridScene } from "./useLotteryGridScene";
import { FALLBACK_LOTTERY_GRID_CONFIG, useLotteryGridStore } from "./useLotteryGridStore";

// EN: LotteryGrid renders the 2D grid canvas while sharing the unified control surface from lottery-ui.
// CN: LotteryGrid 负责绘制 2D 网格画布，并复用 lottery-ui 提供的控制面板与弹窗。

interface RemoteUser {
  uid?: number | string;
  nick_name?: unknown;
  avatar_link?: string | null;
}

const FALLBACK_AVATAR_URL = "https://gw.alipayobjects.com/mdn/rms_47f090/afts/img/A*ti0gQIRkBd0AAAAAAAAAAAAAARQnAQ";

const sanitizeAvatarUrl = (url?: string | null) => {
  if (!url) {
    return FALLBACK_AVATAR_URL;
  }
  const normalized = String(url).trim().replace(/\s+/g, "");
  if (!/^https?:\/\//i.test(normalized)) {
    return FALLBACK_AVATAR_URL;
  }
  return normalized;
};

const resolveDisplayName = (rawName: RemoteUser["nick_name"], fallback: string) => {
  if (typeof rawName === "string") {
    const trimmed = rawName.trim();
    if (trimmed.length > 0) {
      return trimmed;
    }
    return fallback;
  }
  if (rawName != null) {
    const stringified = String(rawName).trim();
    return stringified.length > 0 ? stringified : fallback;
  }
  return fallback;
};

const mapRemoteUsers = (data: unknown): User[] => {
  if (!Array.isArray(data)) {
    throw new Error("Invalid users payload");
  }
  const deduped = new Map<string, User>();
  (data as RemoteUser[]).forEach((user, index) => {
    if (!user || typeof user !== "object") {
      return;
    }
    const id = user.uid ? String(user.uid) : `remote-${index}`;
    const name = resolveDisplayName(user.nick_name, `藏家${index + 1}`);
    const avatarUrl = sanitizeAvatarUrl(user.avatar_link);
    if (!deduped.has(id)) {
      deduped.set(id, { id, name, avatarUrl });
    }
  });
  const result = Array.from(deduped.values());
  if (result.length === 0) {
    throw new Error("No valid remote users");
  }
  return result;
};

const composeConfig = (
  baseConfig: LotteryGridConfig,
  overrides: Array<Partial<LotteryGridConfig> | undefined>
): LotteryGridConfig => {
  return overrides.reduce<LotteryGridConfig>(
    (current, override) => {
      if (!override) return current;
      const { text: overrideText, ...rest } = override;
      return {
        ...current,
        ...rest,
        text: {
          ...current.text,
          ...(overrideText ?? {})
        }
      };
    },
    { ...baseConfig, text: { ...baseConfig.text } }
  );
};

export interface LotteryGridRef {
  start: (withCountdown?: boolean) => void;
  pause: () => void;
  stop: () => void;
  resetView: () => void;
  toggleFullscreen: () => void;
  openSettings: () => void;
}

export interface LotteryGridProps extends Partial<LotteryGridConfig> {
  defaultConfig?: Partial<LotteryGridConfig>;
  users?: User[];
  demoUsers?: User[];
  showBottomControls?: boolean;
  configUrl?: string;
}

export const LotteryGrid = forwardRef<LotteryGridRef, LotteryGridProps>((props, ref) => {
  const { users, demoUsers, configUrl, defaultConfig: customDefaultConfig, ...configOverrides } = props;
  const configOverridesKey = useMemo(() => JSON.stringify(configOverrides), [configOverrides]);
  const overridesForMerge = useMemo(() => configOverrides as Partial<LotteryGridConfig>, [configOverridesKey]);

  const containerRef = useRef<HTMLDivElement>(null);
  const { state, setState, setAllUsers, currentWinner, config, setConfig, updateConfig } = useLotteryGridStore();
  const { startLottery, stopLottery, resetView } = useLotteryGridScene(containerRef);

  const fallbackDemoUsers = useMemo<User[]>(() => {
    if (demoUsers && demoUsers.length > 0) {
      return demoUsers;
    }
    return Array.from({ length: 50 }, (_, index) => ({
      id: `demo-${index + 1}`,
      name: `用户${index + 1}`,
      avatarUrl: FALLBACK_AVATAR_URL
    }));
  }, [demoUsers]);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [autoNextCount, setAutoNextCount] = useState<number | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isDemoData, setIsDemoData] = useState(false);
  const [demoWarning, setDemoWarning] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [areControlsVisible, setAreControlsVisible] = useState(true);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // BGM and Atmosphere
  const bgmRef = useRef<HTMLAudioElement>(null);
  const atmosphereRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (bgmRef.current) {
      bgmRef.current.volume = 0.5;
      if (config.bgmUrl && state !== "IDLE") {
        bgmRef.current.play().catch(() => {});
      } else {
        bgmRef.current.pause();
      }
    }
  }, [config.bgmUrl, state]);

  useEffect(() => {
    if (atmosphereRef.current) {
      atmosphereRef.current.volume = 0.5;
      if (config.atmosphereUrl) {
        atmosphereRef.current.play().catch(() => {});
      } else {
        atmosphereRef.current.pause();
      }
    }
  }, [config.atmosphereUrl]);

  // Initialize Data
  useEffect(() => {
    // Load config from local storage
    const savedConfigStr = localStorage.getItem("lotteryGridConfig_v1");
    let savedConfig: Partial<LotteryGridConfig> | undefined;
    if (savedConfigStr) {
      try {
        const parsed = JSON.parse(savedConfigStr);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          savedConfig = parsed as Partial<LotteryGridConfig>;
        }
      } catch (e) {
        console.error("Failed to load config", e);
      }
    }
    // Priority: Fallback < Default < Saved < Overrides
    setConfig(composeConfig(FALLBACK_LOTTERY_GRID_CONFIG, [customDefaultConfig, savedConfig, overridesForMerge]));

    if (!configUrl) {
      return;
    }

    let cancelled = false;
    const loadRemoteConfig = async () => {
      try {
        const response = await fetch(configUrl, { cache: "no-store" });
        if (!response.ok) throw new Error("Config fetch failed");
        const remoteConfig = await response.json();
        if (cancelled) return;
        // Priority: Fallback < Remote < Default < Saved < Overrides
        setConfig(
          composeConfig(FALLBACK_LOTTERY_GRID_CONFIG, [
            remoteConfig,
            customDefaultConfig,
            savedConfig,
            overridesForMerge
          ])
        );
      } catch (e) {
        console.warn("Failed to load remote config", e);
      }
    };
    loadRemoteConfig();
    return () => {
      cancelled = true;
    };
  }, [configUrl, customDefaultConfig, overridesForMerge, setConfig]);
  useEffect(() => {
    if (users && users.length > 0) {
      setAllUsers(users);
      setIsDemoData(false);
      setDemoWarning(null);
      return;
    }

    if (config.remoteUsersUrl) {
      setIsLoadingData(true);
      fetch(config.remoteUsersUrl)
        .then((res) => res.json())
        .then((data) => {
          const mapped = mapRemoteUsers(data);
          setAllUsers(mapped);
          setIsDemoData(false);
          setDemoWarning(null);
        })
        .catch((err) => {
          console.error("Failed to load remote users", err);
          setAllUsers(fallbackDemoUsers);
          setIsDemoData(true);
          setDemoWarning("远程数据加载失败，已切换至演示数据");
        })
        .finally(() => setIsLoadingData(false));
    } else {
      setAllUsers(fallbackDemoUsers);
      setIsDemoData(true);
      setDemoWarning(null);
    }
  }, [users, config.remoteUsersUrl, fallbackDemoUsers, setAllUsers]);

  // Auto Start Next Round Logic
  useEffect(() => {
    if (state === "RESULT" && config.autoStartNextRound) {
      const delay = config.autoStartDelay || 3000;
      const seconds = Math.ceil(delay / 1000);
      setAutoNextCount(seconds);

      let remaining = seconds;
      const timer = setInterval(() => {
        remaining--;
        if (remaining <= 0) {
          clearInterval(timer);
          handleCloseResult(true); // Auto start next
        } else {
          setAutoNextCount(remaining);
        }
      }, 1000);

      return () => clearInterval(timer);
    } else {
      setAutoNextCount(null);
    }
  }, [state, config.autoStartNextRound, config.autoStartDelay]);

  // Handlers
  const handleStart = (withCountdown = true) => {
    if (state !== "IDLE" && state !== "PAUSED") return;

    if (withCountdown) {
      let count = 3;
      setCountdown(count);
      setState("COUNTDOWN");
      const timer = setInterval(() => {
        count--;
        if (count <= 0) {
          clearInterval(timer);
          setCountdown(null);
          startLottery(false);
        } else {
          setCountdown(count);
        }
      }, 1000);
    } else {
      startLottery(false);
    }
  };

  // Ref to access latest handleStart in async callbacks
  const handleStartRef = useRef(handleStart);
  useEffect(() => {
    handleStartRef.current = handleStart;
  });

  const handlePause = () => {
    if (state === "SPINNING") setState("PAUSED");
  };

  const handleStop = () => {
    if (state === "SPINNING") stopLottery();
  };

  const handleCloseResult = (autoStart = false) => {
    setAutoNextCount(null);
    setState("IDLE");
    resetView(() => {
      if (autoStart) {
        setTimeout(() => {
          handleStartRef.current(false);
        }, 200);
      }
    });
  };

  const handleResetView = () => {
    resetView();
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const handleScreenshot = () => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `lottery-grid-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleStartRecord = () => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (!canvas) return;
    try {
      const stream = canvas.captureStream(30);

      const mimeTypes = ["video/webm;codecs=vp9", "video/webm", "video/mp4"];
      const mimeType = mimeTypes.find((type) => MediaRecorder.isTypeSupported(type)) || "";

      if (!mimeType) {
        console.error("No supported mime type found for MediaRecorder");
        alert("当前浏览器不支持录屏功能");
        return;
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) recordedChunksRef.current.push(event.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        const ext = mimeType.includes("mp4") ? "mp4" : "webm";
        link.download = `lottery-grid-record-${Date.now()}.${ext}`;
        link.click();
        URL.revokeObjectURL(url);
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (e) {
      console.error("Failed to start recording", e);
      alert("录屏启动失败");
    }
  };

  const handleStopRecord = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  useImperativeHandle(ref, () => ({
    start: handleStart,
    pause: handlePause,
    stop: handleStop,
    resetView: handleResetView,
    toggleFullscreen: toggleFullScreen,
    openSettings: () => setShowSettings(true)
  }));

  return (
    <div
      className="relative w-full h-screen overflow-hidden font-sans text-white bg-cover bg-center bg-no-repeat"
      style={{
        backgroundColor: config.backgroundColor || "#050510",
        backgroundImage: config.backgroundImageUrl ? `url(${config.backgroundImageUrl})` : undefined
      }}
    >
      <div ref={containerRef} className="absolute inset-0 z-0" />

      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-6">
        <TopInfo state={state} config={config} />

        {state === "COUNTDOWN" && countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
            <div className="text-[150px] font-black text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.8)] animate-bounce">
              {countdown}
            </div>
          </div>
        )}

        <ControlBar
          state={state}
          text={config.text}
          onStart={() => handleStart(true)}
          onPause={handlePause}
          onResume={() => handleStart(false)}
          onStop={handleStop}
          onResetView={handleResetView}
          onToggleFullscreen={toggleFullScreen}
          onOpenSettings={() => setShowSettings(true)}
          onToggleControls={() => setAreControlsVisible(!areControlsVisible)}
          onScreenshot={handleScreenshot}
          onStartRecord={handleStartRecord}
          onStopRecord={handleStopRecord}
          isRecording={isRecording}
          showTools={config.showTools}
          showHelper={config.showHelper}
          areControlsVisible={areControlsVisible}
        />
      </div>

      {state === "RESULT" && currentWinner && (
        <ResultModal
          winner={currentWinner}
          text={config.text}
          showResultAutoButton={config.showResultAutoButton}
          showResultNextButton={config.showResultNextButton}
          autoNextCount={autoNextCount}
          onAutoStart={() => handleCloseResult(true)}
          onNext={() => handleCloseResult(true)}
          onClose={() => handleCloseResult(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          config={config}
          onUpdateConfig={(updates) => {
            console.log("Updating config", updates);
            updateConfig(updates);
            localStorage.setItem("lotteryGridConfig_v1", JSON.stringify({ ...config, ...updates }));
          }}
          onClose={() => setShowSettings(false)}
          onReset={() => {
            if (window.confirm("确定要恢复默认设置吗？")) {
              setConfig(FALLBACK_LOTTERY_GRID_CONFIG);
              localStorage.removeItem("lotteryGridConfig_v1");
            }
          }}
        />
      )}

      {isLoadingData && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {isDemoData && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="bg-yellow-500/20 border border-yellow-500/50 text-yellow-200 px-6 py-2 rounded-full backdrop-blur-md text-sm font-medium shadow-[0_0_15px_rgba(234,179,8,0.3)] animate-pulse flex items-center gap-2">
            <span className="text-lg">⚠️</span>
            {demoWarning ? `${config.text.msgDemoData} · ${demoWarning}` : config.text.msgDemoData}
          </div>
        </div>
      )}

      {/* Audio Elements */}
      {config.bgmUrl && <audio ref={bgmRef} src={config.bgmUrl} loop={config.loopBgm} />}
      {config.atmosphereUrl && <audio ref={atmosphereRef} src={config.atmosphereUrl} loop />}
    </div>
  );
});

LotteryGrid.displayName = "LotteryGrid";
