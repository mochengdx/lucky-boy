import { PlanetStar, type User } from "@lucky-boy/planet-star";
import { useEffect, useState } from "react";
import { VirtualGrid } from "./components/VirtualGrid";
import { VirtualList } from "./components/VirtualList";
import { PLANET_STAR_DEFAULT_CONFIG } from "./config/planetStarDefaultConfig";

const REMOTE_USERS_URL =
  "https://mdn.alipayobjects.com/chain_myent/afts/file/mFVkRZySEOcAAAAAdpAAAAgAevN2AABr?t=FEpAvUyx_4Mo_b8qvvucmbjfwxXTq8T-3-_nBHcqt88DAAAAZAAAdvNpOXyX";
const FALLBACK_AVATAR_URL = "https://gw.alipayobjects.com/mdn/rms_47f090/afts/img/A*ti0gQIRkBd0AAAAAAAAAAAAAARQnAQ";
const REMOTE_CONFIG_URL = "/planet-star-config.json";

const BRIGHT_COLORS = [
  "#FF6B6B", // Red
  "#4ECDC4", // Teal
  "#45B7D1", // Blue
  "#96CEB4", // Green
  "#FFEEAD", // Yellow
  "#D4A5A5", // Pink
  "#9B59B6", // Purple
  "#3498DB", // Blue
  "#E67E22", // Orange
  "#2ECC71" // Green
];

const DEMO_USERS: User[] = Array.from({ length: 50 }, (_, index) => ({
  id: `demo-${index + 1}`,
  name: `鲸友${index + 1}`,
  avatarUrl: FALLBACK_AVATAR_URL
}));

const generateData = (count: number, start: number) => {
  return Array.from({ length: count }).map((_, i) => ({
    id: start + i,
    title: `Item ${start + i}`,
    description:
      `This is description for item ${start + i}. It might be long to test dynamic height. ` +
      (Math.random() > 0.5
        ? "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
        : "")
  }));
};

export default function App() {
  const [view, setView] = useState<"planet" | "list">("list");
  const [listViewMode, setListViewMode] = useState<"list" | "grid">("list");
  const [useWindowScroll, setUseWindowScroll] = useState(false);

  // List State
  const [listData, setListData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<any>(null);

  const loadMore = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const newData = generateData(20, listData.length);
      setListData((prev) => [...prev, ...newData]);
      if (listData.length + newData.length >= 1000) {
        setHasMore(false);
      }
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    setLoading(true);
    setHasMore(true);
    setListData([]);
    const newData = generateData(20, 0);
    setListData(newData);
    setLoading(false);
  };

  useEffect(() => {
    if (view === "list" && listData.length === 0) {
      refresh();
    }
  }, [view]);

  // Manage body overflow for Window Scroll mode
  useEffect(() => {
    if (view === "list" && useWindowScroll) {
      document.body.style.overflow = "auto";
      document.body.style.height = "auto";
      document.documentElement.style.height = "auto";
    } else {
      document.body.style.overflow = "hidden";
      document.body.style.height = "100%";
      document.documentElement.style.height = "100%";
    }
    return () => {
      document.body.style.overflow = "hidden";
      document.body.style.height = "100%";
      document.documentElement.style.height = "100%";
    };
  }, [view, useWindowScroll]);

  if (view === "list") {
    return (
      <div style={useWindowScroll ? {} : { height: "100vh", display: "flex", flexDirection: "column" }}>
        <div
          style={{
            padding: 10,
            borderBottom: "1px solid #ccc",
            display: "flex",
            gap: 10,
            position: useWindowScroll ? "sticky" : "static",
            top: 0,
            zIndex: 10,
            background: "white"
          }}
        >
          <button onClick={() => setView("planet")} className="px-4 py-2 bg-blue-500 text-white rounded">
            Back to Planet
          </button>
          <button onClick={refresh} className="px-4 py-2 bg-green-500 text-white rounded">
            Refresh
          </button>
          <button
            onClick={() => setUseWindowScroll(!useWindowScroll)}
            className="px-4 py-2 bg-purple-500 text-white rounded"
          >
            Window Scroll: {useWindowScroll ? "ON" : "OFF"}
          </button>
          <button
            onClick={() => setListViewMode(listViewMode === "list" ? "grid" : "list")}
            className="px-4 py-2 bg-orange-500 text-white rounded"
          >
            Switch to {listViewMode === "list" ? "Grid" : "List"}
          </button>
        </div>
        <div style={useWindowScroll ? {} : { flex: 1, overflow: "hidden" }}>
          {listViewMode === "list" ? (
            <VirtualList
              dataState={{ list: listData, loading, error, hasMore }}
              dataActions={{ refresh, loadMore }}
              renderItem={(item) => (
                <div style={{ padding: 16, borderBottom: "1px solid #eee" }}>
                  <div style={{ fontWeight: "bold" }}>{item.title}</div>
                  <div>{item.description}</div>
                </div>
              )}
              useWindowScroll={useWindowScroll}
            />
          ) : (
            <VirtualGrid
              dataState={{ list: listData, loading, error, hasMore }}
              dataActions={{ refresh, loadMore }}
              columnCount={2}
              renderItem={(item, index) => (
                <div
                  style={{
                    padding: 16,
                    backgroundColor: BRIGHT_COLORS[index % BRIGHT_COLORS.length],
                    borderRadius: 8,
                    height: "100%",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
                  }}
                >
                  <div style={{ fontWeight: "bold", marginBottom: 8, color: "rgba(0,0,0,0.7)" }}>{item.title}</div>
                  <div style={{ color: "rgba(0,0,0,0.6)" }}>{item.description}</div>
                </div>
              )}
              useWindowScroll={useWindowScroll}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ position: "fixed", top: 10, left: 10, zIndex: 9999 }}>
        <button onClick={() => setView("list")} className="px-4 py-2 bg-blue-500 text-white rounded shadow">
          Switch to Virtual List
        </button>
      </div>
      <PlanetStar
        defaultConfig={PLANET_STAR_DEFAULT_CONFIG}
        remoteUsersUrl={REMOTE_USERS_URL}
        demoUsers={DEMO_USERS}
        configUrl={REMOTE_CONFIG_URL}
      />
    </>
  );
}
