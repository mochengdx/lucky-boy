import React, { useState } from "react";

import LotteryPlanet from "./components/LotteryPlanet/LotteryPlanet";
import PlanetMap from "./components/PlanetMap/PlanetMap";

export default function App() {
  const [view, setView] = useState<"lottery" | "planet">("lottery");

  return (
    <React.Fragment>
      {view === "lottery" ? <LotteryPlanet /> : <PlanetMap />}

      <div className="fixed top-20 left-6 z-[100] flex flex-col gap-2">
        <button
          onClick={() => setView("lottery")}
          className={`px-4 py-2 rounded-full text-xs font-bold transition border border-white/10 backdrop-blur-md ${
            view === "lottery" ? "bg-blue-600 text-white" : "bg-black/40 text-gray-400 hover:bg-white/10"
          }`}
        >
          Lottery Planet
        </button>
        <button
          onClick={() => setView("planet")}
          className={`px-4 py-2 rounded-full text-xs font-bold transition border border-white/10 backdrop-blur-md ${
            view === "planet" ? "bg-blue-600 text-white" : "bg-black/40 text-gray-400 hover:bg-white/10"
          }`}
        >
          Planet Map (New)
        </button>
      </div>
    </React.Fragment>
  );
}
