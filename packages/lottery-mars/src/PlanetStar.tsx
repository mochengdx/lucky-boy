import { ControlBar, ResultModal, SettingsModal, TopInfo } from "@lucky-boy/lottery-ui";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { PlanetStarConfig, User } from "./types";
import { usePlanetStarScene } from "./usePlanetStarScene";
import { FALLBACK_PLANET_STAR_CONFIG, usePlanetStarStore } from "./usePlanetStarStore";

// EN: PlanetStar stitches the Three.js scene with shared lottery UI elements to power the Mars experience.
// CN: PlanetStar 将 Three.js 场景与通用抽奖 UI 组合，驱动火星主题的抽奖体验。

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
  baseConfig: PlanetStarConfig,
  overrides: Array<Partial<PlanetStarConfig> | undefined>
): PlanetStarConfig => {
  return overrides.reduce<PlanetStarConfig>(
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

export interface PlanetStarRef {
  start: (withCountdown?: boolean) => void;
  pause: () => void;
  stop: () => void;
  resetView: () => void;
  toggleFullscreen: () => void;
  openSettings: () => void;
}

export interface PlanetStarProps extends Partial<PlanetStarConfig> {
  defaultConfig?: PlanetStarConfig;
  users?: User[];
  demoUsers?: User[];
  showBottomControls?: boolean;
  configUrl?: string;
}

/**
 * PlanetStar Component
 *
 * 这是一个基于 planetPlus.html 的 React 组件实现。
 * 它包含了一个 3D 星球抽奖场景，以及配套的 UI 控制（开始、暂停、停止、结果展示、设置）。
 */
export const PlanetStar = forwardRef<PlanetStarRef, PlanetStarProps>((props, ref) => {
  const {
    users,
    demoUsers,
    configUrl,
    showBottomControls = true,
    defaultConfig: customDefaultConfig,
    ...configOverrides
  } = props;
  const configOverridesKey = useMemo(() => JSON.stringify(configOverrides), [configOverrides]);
  const overridesForMerge = useMemo(() => configOverrides as Partial<PlanetStarConfig>, [configOverridesKey]);

  const containerRef = useRef<HTMLDivElement>(null);
  const { state, setState, setAllUsers, setVisibleUsers, currentWinner, config, setConfig, updateConfig, allUsers } =
    usePlanetStarStore();
  const { stopLottery, resetView } = usePlanetStarScene(containerRef);

  const fallbackDemoUsers = useMemo<User[]>(() => {
    if (demoUsers && demoUsers.length > 0) {
      return demoUsers;
    }

    return Array.from({ length: 50 }, (_, index) => ({
      id: `demo-${index + 1}`,
      name: `鲸友${index + 1}`,
      avatarUrl: FALLBACK_AVATAR_URL
    }));
  }, [demoUsers]);

  // 倒计时状态 / Countdown State
  const [countdown, setCountdown] = useState<number | null>(null);
  // 自动下一轮倒计时 / Auto Next Round Countdown
  const [autoNextCount, setAutoNextCount] = useState<number | null>(null);
  // 设置弹窗状态 / Settings Modal State
  const [showSettings, setShowSettings] = useState(false);
  // 数据加载状态 / Data Loading State
  const [isLoadingData, setIsLoadingData] = useState(false);
  // 是否使用演示数据 / Is Demo Data
  const [isDemoData, setIsDemoData] = useState(false);
  const [demoWarning, setDemoWarning] = useState<string | null>(null);
  // 录屏状态 / Recording State
  const [isRecording, setIsRecording] = useState(false);
  // 控制栏可见性 / Control bar visibility
  const [areControlsVisible, setAreControlsVisible] = useState(true);
  const [isDesktopViewport, setIsDesktopViewport] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const controlToggleShortcut = "Ctrl/Cmd + Shift + H";

  // 初始化数据 / Initialize Data
  useEffect(() => {
    // Load config from local storage
    const savedConfigStr = localStorage.getItem("lotteryConfig_v3");
    let savedConfig: Partial<PlanetStarConfig> | undefined;
    if (savedConfigStr) {
      try {
        const parsed = JSON.parse(savedConfigStr);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          savedConfig = parsed as Partial<PlanetStarConfig>;
        }
      } catch (e) {
        console.error("Failed to load config", e);
      }
    }

    // Priority: Fallback < Default (Attribute) < Saved (Local) < Overrides (Attribute)
    // Adjusted Priority: Saved config should override default config to persist user changes.
    setConfig(composeConfig(FALLBACK_PLANET_STAR_CONFIG, [customDefaultConfig, savedConfig, overridesForMerge]));

    if (!configUrl) {
      return;
    }

    let cancelled = false;

    const loadRemoteConfig = async () => {
      try {
        const response = await fetch(configUrl, { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`Failed to fetch config: ${response.status} ${response.statusText}`);
        }

        const payload = await response.json();
        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
          throw new Error("Invalid config payload");
        }

        if (cancelled) return;

        const remoteConfig = payload as Partial<PlanetStarConfig>;
        // Priority: Fallback < Remote < Default < Saved < Overrides
        // Adjusted Priority: Remote < Default < Saved (User) < Overrides (Force)
        setConfig(
          composeConfig(FALLBACK_PLANET_STAR_CONFIG, [
            remoteConfig,
            customDefaultConfig,
            savedConfig,
            overridesForMerge
          ])
        );
      } catch (error) {
        console.warn("Failed to load remote config", error);
      }
    };

    loadRemoteConfig();

    return () => {
      cancelled = true;
    };
  }, [configUrl, customDefaultConfig, overridesForMerge, setConfig]);

  // Load user data either from props or via configured remote URL.
  // 根据传入的用户数据或配置的远端地址加载抽奖名单。
  useEffect(() => {
    debugger;
    // Case 1: Direct users array provided via props
    if (Array.isArray(users) && users.length > 0) {
      setAllUsers(users);
      setVisibleUsers(users.slice(0, config.cardCount));
      setIsDemoData(false);
      setDemoWarning(null);
      setIsLoadingData(false);
      return;
    }

    const sourceUrl = (config.remoteUsersUrl || "").trim();

    if (!sourceUrl) {
      // No remote URL configured, fall back to demo users
      setAllUsers(fallbackDemoUsers);
      setVisibleUsers(fallbackDemoUsers.slice(0, config.cardCount));
      setIsDemoData(true);
      setDemoWarning("未配置远端数据地址，已使用演示数据");
      setIsLoadingData(false);
      return;
    }

    let cancelled = false;

    const loadRemoteUsers = async () => {
      setIsLoadingData(true);
      setDemoWarning(null);

      try {
        const response = await fetch(sourceUrl, { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`Failed to fetch users: ${response.status} ${response.statusText}`);
        }

        const payload = await response.json();
        const mappedUsers = mapRemoteUsers(payload);

        if (cancelled) return;

        setAllUsers(mappedUsers);
        setVisibleUsers(mappedUsers.slice(0, config.cardCount));
        setIsDemoData(false);
        setDemoWarning(null);
      } catch (error) {
        console.error("Failed to load remote users, falling back to demo data", error);
        if (cancelled) return;

        setAllUsers(fallbackDemoUsers);
        setVisibleUsers(fallbackDemoUsers.slice(0, config.cardCount));
        setIsDemoData(true);
        setDemoWarning("远端数据异常，已使用演示数据");
      } finally {
        if (!cancelled) {
          setIsLoadingData(false);
        }
      }
    };

    loadRemoteUsers();

    return () => {
      cancelled = true;
    };
  }, [users, config.remoteUsersUrl, fallbackDemoUsers]);

  useEffect(() => {
    setVisibleUsers(allUsers.slice(0, config.cardCount));
  }, [allUsers, config.cardCount, setVisibleUsers]);

  const toggleControlsVisibility = useCallback(() => {
    setAreControlsVisible((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!showBottomControls) {
      setAreControlsVisible(false);
      return undefined;
    }

    setAreControlsVisible(true);

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target) {
        const tagName = target.tagName;
        if (tagName === "INPUT" || tagName === "TEXTAREA" || target.isContentEditable) {
          return;
        }
      }

      const pressedToggleKey = event.code === "KeyH" || event.key === "H" || event.key === "h";
      if (!pressedToggleKey) {
        return;
      }

      const hasModifier = event.shiftKey && (event.metaKey || event.ctrlKey);
      if (!hasModifier) {
        return;
      }

      event.preventDefault();
      toggleControlsVisibility();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showBottomControls, toggleControlsVisibility]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(min-width: 768px)");

    const handleViewportChange = (event: MediaQueryListEvent | MediaQueryList) => {
      setIsDesktopViewport(event.matches);
    };

    handleViewportChange(mediaQuery);

    const listener = (event: MediaQueryListEvent) => handleViewportChange(event);
    mediaQuery.addEventListener("change", listener);

    return () => {
      mediaQuery.removeEventListener("change", listener);
    };
  }, []);

  // 自动停止逻辑 / Auto Stop Logic
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (state === "SPINNING") {
      timer = setTimeout(() => {
        // Check if still spinning (user might have paused or stopped manually)
        if (usePlanetStarStore.getState().state === "SPINNING") {
          handleStop();
        }
      }, config.spinDuration);
    }
    return () => clearTimeout(timer);
  }, [state, config.spinDuration]);

  // 开始抽奖处理 / Handle Start
  const handleStart = (withCountdown = true) => {
    // Use getState() to ensure we have the latest state, especially when called immediately after setState
    if (usePlanetStarStore.getState().state !== "IDLE") return;

    if (withCountdown) {
      setState("COUNTDOWN");
      let count = 3;
      setCountdown(count);
      const timer = setInterval(() => {
        count--;
        setCountdown(count);
        if (count <= 0) {
          clearInterval(timer);
          setCountdown(null);
          setState("SPINNING");
        }
      }, 1000);
    } else {
      setState("SPINNING");
    }
  };

  // 暂停/继续处理 / Handle Pause/Resume
  const handlePause = () => {
    if (state === "SPINNING") setState("PAUSED");
    else if (state === "PAUSED") setState("SPINNING");
  };

  // 停止抽奖处理 / Handle Stop
  const handleStop = () => {
    if (state !== "SPINNING" && state !== "PAUSED") return;
    setState("STOPPING");
    stopLottery(() => {
      setState("RESULT");
      // 自动开始下一轮逻辑 / Auto Start Next Round Logic
      if (config.autoStartNextRound) {
        let autoCount = config.autoStartDelay / 1000;
        setAutoNextCount(autoCount);
        const autoTimer = setInterval(() => {
          autoCount--;
          setAutoNextCount(autoCount);
          if (autoCount <= 0) {
            clearInterval(autoTimer);
            handleCloseResult(true);
          }
        }, 1000);
        (window as any)._autoNextTimer = autoTimer;
      }
    });
  };

  // 关闭结果弹窗 / Close Result Modal
  const handleCloseResult = (autoStart = false) => {
    if ((window as any)._autoNextTimer) clearInterval((window as any)._autoNextTimer);
    setAutoNextCount(null);

    // Close modal immediately
    setState("IDLE");

    // Reset view, then start next round if requested
    // 重置视角，如果需要则在完成后开始下一轮
    resetView(() => {
      if (autoStart) {
        // Wait 0.2s before starting next round
        // 调整完成后暂停 0.2s 再开始
        setTimeout(() => {
          handleStart(false);
        }, 200);
      }
    });
  };

  // 仅重置视角 / Reset View Only
  const handleResetView = () => {
    resetView();
  };

  // 全屏切换 / Toggle Fullscreen
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  // 截图 / Screenshot
  // Captures the current canvas state as an image and triggers download.
  // 捕获当前 Canvas 状态为图片并触发下载。
  // Note: Requires preserveDrawingBuffer: true in WebGLRenderer.
  // 注意：需要在 WebGLRenderer 中开启 preserveDrawingBuffer: true。
  const handleScreenshot = () => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `planet-star-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // 开始录屏 / Start Recording
  // Uses MediaRecorder API to record the canvas stream.
  // 使用 MediaRecorder API 录制 Canvas 流。
  const handleStartRecord = () => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (!canvas) return;

    try {
      // Capture stream at 30 FPS / 以 30 FPS 捕获流
      // @ts-ignore captureStream is not yet universally typed in the DOM lib
      const stream = canvas.captureStream(30); // 30 FPS
      const mimeTypes = [
        'video/mp4; codecs="avc1.4d002a, mp4a.40.2"', // H.264 + AAC (最通用的 MP4)
        "video/mp4", // 基础 MP4
        "video/webm; codecs=h264", // WebM 容器但使用 H.264
        "video/webm" // 最后的回退方案
      ];
      const mimeType = mimeTypes.find((type) => MediaRecorder.isTypeSupported(type)) || "";

      if (!mimeType) {
        console.error("No supported mime type found for MediaRecorder");
        alert("当前浏览器不支持录屏功能");
        return;
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType });

      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      // Collect data chunks / 收集数据块
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      // Handle stop event to save file / 处理停止事件以保存文件
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType || "video/webm" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        const ext = mimeType.includes("mp4") ? "mp4" : "webm";
        link.download = `planet-star-record-${Date.now()}.${ext}`;
        link.click();
        URL.revokeObjectURL(url);
        recordedChunksRef.current = [];
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (e) {
      console.error("Failed to start recording", e);
      alert("录屏启动失败，请检查浏览器兼容性");
    }
  };

  // 停止录屏 / Stop Recording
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
      className="relative w-full h-screen overflow-hidden font-sans text-white"
      data-item={123}
      style={{
        backgroundColor: config.backgroundColor || "#050510"
      }}
    >
      {config.backgroundImageUrl && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `url(${config.backgroundImageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            opacity: 0.1,
            zIndex: 0
          }}
        />
      )}
      {/* 3D 容器 / 3D Container */}
      <div ref={containerRef} className="absolute inset-0" style={{ zIndex: 1 }} />

      {/* UI 层 / UI Layer */}
      <div className="absolute inset-0 flex flex-col justify-between p-6" style={{ zIndex: 2, pointerEvents: "none" }}>
        {/* 顶部信息 / Top Info */}
        <TopInfo state={state} config={config} />

        {/* 倒计时覆盖层 / Countdown Overlay */}
        {state === "COUNTDOWN" && countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
            <div className="text-[150px] font-black text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.8)] animate-bounce">
              {countdown}
            </div>
          </div>
        )}

        {/* 底部控制栏 / Bottom Control Bar */}
        {areControlsVisible ? (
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
        ) : (
          showBottomControls &&
          isDesktopViewport &&
          config.showHelper && (
            <div className="absolute bottom-6 left-6 md:bottom-8 md:left-8 pointer-events-none">
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs md:text-sm text-gray-200 shadow-[0_0_20px_rgba(0,0,0,0.4)]">
                <span className="text-lg">❔</span>
                <span className="whitespace-nowrap">按 {controlToggleShortcut} 显示控制面板</span>
              </div>
            </div>
          )
        )}
      </div>

      {/* 结果弹窗 / Result Modal */}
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

      {/* 设置弹窗 / Settings Modal */}
      {showSettings && (
        <SettingsModal
          config={config}
          onUpdateConfig={(updates) => {
            updateConfig(updates);
            // Save to local storage immediately or debounce it
            localStorage.setItem("lotteryConfig_v3", JSON.stringify({ ...config, ...updates }));
          }}
          onClose={() => setShowSettings(false)}
          onReset={() => {
            if (window.confirm("确定要恢复默认设置吗？")) {
              setConfig(FALLBACK_PLANET_STAR_CONFIG);
              localStorage.removeItem("lotteryConfig_v3");
            }
          }}
        />
      )}

      {/* Loading Overlay */}
      {isLoadingData && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* Demo Data Warning */}
      {isDemoData && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="bg-yellow-500/20 border border-yellow-500/50 text-yellow-200 px-6 py-2 rounded-full backdrop-blur-md text-sm font-medium shadow-[0_0_15px_rgba(234,179,8,0.3)] animate-pulse flex items-center gap-2">
            <span className="text-lg">⚠️</span>
            {demoWarning ? `${config.text.msgDemoData} · ${demoWarning}` : config.text.msgDemoData}
          </div>
        </div>
      )}
    </div>
  );
});

PlanetStar.displayName = "PlanetStar";
