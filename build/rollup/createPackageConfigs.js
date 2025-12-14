import fs from "fs";
import path from "path";
import dts from "rollup-plugin-dts";
import { createBaseConfig, ROLLUP_EXTENSIONS } from "./createBaseConfig.js";

// EN: Locate workspace packages folder; assumes pnpm workspace layout.
// CN: 指向工作区的 packages 目录，基于 pnpm workspace 布局。
const PACKAGES_DIR = path.resolve(process.cwd(), "packages");

/**
 * EN: Shared JSON reader so helpers remain consistent about UTF-8 decoding.
 * CN: 统一的 JSON 读取方法，确保辅助函数一致使用 UTF-8 解码。
 */
function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function discoverPackages() {
  // EN: Abort gracefully when no packages folder exists (e.g. partial clones or examples-only installs).
  // CN: 在不存在 packages 目录时提前返回，适配仅克隆示例等场景。
  if (!fs.existsSync(PACKAGES_DIR)) return [];

  // EN: Discover each immediate child package by inspecting directories with a manifest.
  // CN: 通过查找包含 package.json 的子目录来发现所有包。
  return fs
    .readdirSync(PACKAGES_DIR)
    .map((pkgName) => path.join(PACKAGES_DIR, pkgName))
    .filter((pkgPath) => fs.statSync(pkgPath).isDirectory())
    .filter((pkgPath) => fs.existsSync(path.join(pkgPath, "package.json")))
    .map((pkgPath) => {
      const manifest = readJson(path.join(pkgPath, "package.json"));
      return { manifest, pkgPath };
    });
}

function collectExternal(manifest) {
  /**
   * EN: Combine all dependency buckets so Rollup treats them as externals by default.
   * CN: 合并所有依赖字段，让 Rollup 默认把它们视为 external。
   */
  const deps = [manifest.dependencies, manifest.peerDependencies, manifest.optionalDependencies];
  // EN: Always externalise the React JSX runtime; bundling it would break host apps relying on a singleton.
  // CN: 始终把 React JSX runtime 视为 external，避免与宿主应用的单例冲突。
  const externals = new Set(["react/jsx-runtime"]);

  deps.forEach((record) => {
    if (!record) return;
    Object.keys(record).forEach((dep) => externals.add(dep));
  });

  return Array.from(externals);
}

function createOutputs(pkgPath) {
  /**
   * EN: Export ESM + CJS so downstream bundlers or Node runtimes can pick what they understand.
   * CN: 同时输出 ESM 与 CJS，方便下游打包器或 Node 环境按需选择。
   */
  return [
    {
      file: path.join(pkgPath, "dist/index.mjs"),
      format: "esm",
      sourcemap: true
    },
    {
      file: path.join(pkgPath, "dist/index.js"),
      format: "cjs",
      sourcemap: true,
      // EN: Force named exports so consumers avoid default interop quirks when tree-shaking.
      // CN: 强制使用具名导出，避免使用者在 tree-shaking 时遇到 default 互操作问题。
      exports: "named"
    }
  ];
}

function createDtsConfig(pkgPath) {
  /**
   * EN: Separate DTS build keeps type emission deterministic without slowing JS bundling.
   * CN: 将类型文件单独构建，保证类型输出可控且不拖慢 JS 打包。
   */
  return {
    // EN: Use the same entry as code output so declaration graph mirrors runtime exports.
    // CN: 使用与代码打包相同的入口，确保声明图与运行时代码一致。
    input: path.join(pkgPath, "src/index.ts"),
    // EN: Emit a single index.d.ts for ergonomics when publishing packages.
    // CN: 只输出一个 index.d.ts，方便发布后的类型引用。
    output: [{ file: path.join(pkgPath, "dist/index.d.ts"), format: "es" }],
    plugins: [
      dts({
        // EN: Respect per-package compiler settings when stitching types; swap to tsconfig.build.json if needed.
        // CN: 在类型拼接时遵循包级编译配置；若需特定构建配置可改用 tsconfig.build.json。
        tsconfig: path.join(pkgPath, "tsconfig.json")
      })
    ]
  };
}

export function createPackageConfigs() {
  /**
   * EN: Build paired JS + DTS configs for every discovered workspace package.
   * CN: 为所有扫描到的工作区包生成成对的 JS 与 DTS 配置。
   */
  return discoverPackages().flatMap(({ manifest, pkgPath }) => {
    const external = collectExternal(manifest);
    // EN: Prefer a dedicated tsconfig.build.json when present to honour package-specific overrides.
    // CN: 若存在 tsconfig.build.json，则优先使用以尊重包级构建覆写。
    const tsconfig = fs.existsSync(path.join(pkgPath, "tsconfig.build.json"))
      ? path.join(pkgPath, "tsconfig.build.json")
      : path.join(pkgPath, "tsconfig.json");

    const codeConfig = createBaseConfig({
      // EN: Default entry is the conventional src/index.ts; override in package if needed.
      // CN: 默认入口采用约定的 src/index.ts；若需自定义可在包内覆盖。
      input: path.join(pkgPath, "src/index.ts"),
      output: createOutputs(pkgPath),
      external,
      tsconfig,
      // EN: Reuse the curated extension list from createBaseConfig to keep Babel/TS in sync.
      // CN: 复用 createBaseConfig 中的扩展名列表，使 Babel 与 TS 处理保持一致。
      extensions: ROLLUP_EXTENSIONS
    });

    // EN: Pair the JS bundle with its declaration output so publish scripts can run a single Rollup command.
    // CN: 将 JS 打包与类型产物配对，方便发布脚本只需运行一次 Rollup。
    const typesConfig = createDtsConfig(pkgPath);

    return [codeConfig, typesConfig];
  });
}

export default createPackageConfigs();
