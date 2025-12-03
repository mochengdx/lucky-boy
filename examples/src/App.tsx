import { PlanetStar, type User } from "@lucky-boy/planet-star";
import { PLANET_STAR_DEFAULT_CONFIG } from "./config/planetStarDefaultConfig";

const REMOTE_USERS_URL =
  "https://mdn.alipayobjects.com/chain_myent/afts/file/mFVkRZySEOcAAAAAdpAAAAgAevN2AABr?t=FEpAvUyx_4Mo_b8qvvucmbjfwxXTq8T-3-_nBHcqt88DAAAAZAAAdvNpOXyX";
const FALLBACK_AVATAR_URL = "https://gw.alipayobjects.com/mdn/rms_47f090/afts/img/A*ti0gQIRkBd0AAAAAAAAAAAAAARQnAQ";
const REMOTE_CONFIG_URL = "/planet-star-config.json";

const DEMO_USERS: User[] = Array.from({ length: 50 }, (_, index) => ({
  id: `demo-${index + 1}`,
  name: `鲸友${index + 1}`,
  avatarUrl: FALLBACK_AVATAR_URL
}));

export default function App() {
  return (
    <PlanetStar
      defaultConfig={PLANET_STAR_DEFAULT_CONFIG}
      remoteUsersUrl={REMOTE_USERS_URL}
      demoUsers={DEMO_USERS}
      configUrl={REMOTE_CONFIG_URL}
    />
  );
}
