import { createLibraryConfig } from "../../build/vite/createLibraryConfig";

export default createLibraryConfig({
  packageRoot: __dirname,
  name: "LotteryTable",
  dts: {
    rollupTypes: false
  }
});
