import React, { useState } from "react";

import { PlanetStar, type User } from "@lucky-boy/planet-star";

export default function App() {
  const [view, setView] = useState<"lottery" | "planet" | "star">("lottery");

  // Generate some mock data for demonstration
  const mockUsers = React.useMemo(() => {
    const users: User[] = [];
    const count = 2000;
    const startId = 15587772722;
    const avatarUrl = "https://gw.alipayobjects.com/mdn/rms_47f090/afts/img/A*ti0gQIRkBd0AAAAAAAAAAAAAARQnAQ";

    for (let i = 0; i < count; i++) {
      users.push({
        id: (startId + i).toString(),
        name: `藏品${i + 1}`,
        avatarUrl: avatarUrl
      });
    }
    return users;
  }, []);

  return (
    <React.Fragment>
      {/* {view === "lottery" && <LotteryPlanet />}
      {view === "planet" && <PlanetMap />} */}
      {/* {view === "star" && <PlanetStar users={mockUsers} />} */}
      <PlanetStar users={mockUsers} />

      {/* <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] flex gap-2 bg-black/60 p-1.5 rounded-full backdrop-blur-md border border-white/10">
        <button
          onClick={() => setView("lottery")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
            view === "lottery" ? "bg-blue-600 text-white shadow-lg" : "text-gray-400 hover:text-white hover:bg-white/10"
          }`}
        >
          Lottery Planet
        </button>
        <button
          onClick={() => setView("planet")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
            view === "planet" ? "bg-blue-600 text-white shadow-lg" : "text-gray-400 hover:text-white hover:bg-white/10"
          }`}
        >
          Planet Map
        </button>
        <button
          onClick={() => setView("star")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
            view === "star" ? "bg-blue-600 text-white shadow-lg" : "text-gray-400 hover:text-white hover:bg-white/10"
          }`}
        >
          Planet Star (Plus)
        </button>
      </div> */}
    </React.Fragment>
  );
}
