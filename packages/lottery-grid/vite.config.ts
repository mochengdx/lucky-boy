import { createLibraryConfig } from "../../build/vite/createLibraryConfig";

export default createLibraryConfig({
  packageRoot: __dirname,
  name: "LotteryGrid",
  dts: {
    rollupTypes: false
  }
});
