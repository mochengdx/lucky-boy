import { PlanetStar, type User } from "@lucky-boy/planet-star";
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

const DEMO_USERS: User[] = Array.from({ length: 550 }, (_, index) => ({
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
  return (
    <>
      <PlanetStar
        defaultConfig={PLANET_STAR_DEFAULT_CONFIG}
        remoteUsersUrl={REMOTE_USERS_URL}
        demoUsers={DEMO_USERS}
        configUrl={REMOTE_CONFIG_URL}
      />
    </>
  );
}
