import type React from "react";
import type { BaseLotteryConfig, LotteryState } from "../types";
import { BgmPlayer } from "./BgmPlayer";

interface TopInfoProps {
  state: LotteryState;
  config: BaseLotteryConfig;
}

export const TopInfo: React.FC<TopInfoProps> = ({ state, config }) => {
  const { text, atmosphereUrl, bgmUrl, loopBgm } = config;

  return (
    <div className="flex justify-between items-start pointer-events-auto w-full gap-3 md:gap-6">
      <div className="bg-planet-panel rounded-xl p-3 md:p-4 shadow-[0_10px_30px_rgba(0,0,0,0.5)] text-white border border-white/10 backdrop-blur-md flex-1 min-w-0 max-w-fit">
        <h1 className="text-xl md:text-3xl font-black mb-1 bg-clip-text text-transparent bg-gradient-to-r from-planet-primary via-planet-secondary to-planet-accent tracking-wide truncate">
          {text.title}
        </h1>
        <div className="mt-2 flex items-center gap-2">
          <div
            className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full ${
              state === "IDLE"
                ? "bg-green-500"
                : state === "SPINNING"
                  ? "bg-red-500 animate-pulse"
                  : state === "PAUSED"
                    ? "bg-yellow-600"
                    : state === "STOPPING"
                      ? "bg-purple-500"
                      : "bg-yellow-500"
            }`}
          ></div>
          <span className="text-xs md:text-sm font-semibold text-gray-300 truncate">
            {state === "IDLE" && text.statusIdle}
            {state === "COUNTDOWN" && text.statusCountdown}
            {state === "SPINNING" && text.statusSpinning}
            {state === "PAUSED" && text.statusPaused}
            {state === "STOPPING" && text.statusStopping}
            {state === "RESULT" && text.statusResult}
          </span>
        </div>
      </div>

      <div className="flex-shrink-0 flex flex-col md:flex-row items-end md:items-center gap-2 md:gap-4">
        <div className="pt-1 md:pt-0 order-2 md:order-1">
          <BgmPlayer bgmUrl={bgmUrl} loopBgm={loopBgm} />
        </div>
        {atmosphereUrl && (
          <img
            src={atmosphereUrl}
            alt="氛围装饰"
            loading="lazy"
            className="w-20 md:w-28 lg:w-32 object-contain pointer-events-none select-none drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)] order-1 md:order-2"
          />
        )}
      </div>
    </div>
  );
};
