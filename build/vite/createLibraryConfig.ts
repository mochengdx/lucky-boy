import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import type { LibraryOptions, UserConfigExport } from "vite";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

export interface LibraryBuildOptions {
  /**
   * EN: Absolute path to the package directory.
   * CN: 指向包根目录的绝对路径。
   */
  packageRoot: string;
  /**
   * EN: Relative entry file, defaults to src/index.ts for library builds.
   * CN: 相对入口文件，库构建默认采用 src/index.ts。
   */
  entry?: string;
  /**
   * EN: Global name when emitting UMD/IIFE bundles (ignored for es/cjs outputs).
   * CN: 当需要生成 UMD/IIFE 时使用的全局变量名（对 es/cjs 无效）。
   */
  name?: string;
  /**
   * EN: Customises emitted file names if default index.{js|mjs} is not desired.
   * CN: 若不想使用默认的 index.{js|mjs}，可通过此项自定义文件名。
   */
  fileName?: LibraryOptions["fileName"];
  /**
   * EN: Rollup format targets; defaults to shipping both ES and CommonJS bundles.
   * CN: Rollup 输出格式，默认同时生成 ES 与 CommonJS。
   */
  formats?: LibraryOptions["formats"];
  /**
   * EN: Extra externals outside package.json (e.g. dynamically loaded globals).
   * CN: package.json 之外额外指定的 external 依赖（如运行时注入的全局变量）。
   */
  additionalExternals?: string[];
  /**
   * EN: Supplementary Rollup global mappings for UMD builds.
   * CN: 为 UMD 构建补充的 Rollup global 映射。
   */
  globals?: Record<string, string>;
  /**
   * EN: Pass-through overrides for the DTS plugin (include/exclude, transformers, etc.).
   * CN: 透传给 DTS 插件的自定义配置（如 include/exclude、transformer 等）。
   */
  dts?: Parameters<typeof dts>[0];
}

/**
 * EN: Base UMD globals for common peer deps so packages need fewer overrides.
 * CN: 为常见的 peer 依赖提供默认 UMD 全局映射，减少额外覆写。
 */
const DEFAULT_GLOBALS: Record<string, string> = {
  react: "React",
  "react-dom": "ReactDOM",
  three: "THREE"
};

/**
 * EN: Small helper to read the package manifest so we can derive externals and defaults.
 * CN: 辅助读取 package.json，以便推导 external 及默认配置。
 */
function readPackageJson(packageRoot: string) {
  const manifestPath = path.resolve(packageRoot, "package.json");
  const raw = fs.readFileSync(manifestPath, "utf8");
  return JSON.parse(raw) as {
    name?: string;
    dependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
    optionalDependencies?: Record<string, string>;
  };
}

/**
 * EN: Collect dependency names from manifest fields and append user-specified extras.
 * CN: 收集 manifest 中的依赖名称并附加用户指定的额外 external。
 */
function computeExternals(pkg: ReturnType<typeof readPackageJson>, extras: string[] = []) {
  const fields = [pkg.dependencies, pkg.peerDependencies, pkg.optionalDependencies];
  const externals = new Set<string>(["react/jsx-runtime", ...extras]);

  fields.forEach((field) => {
    if (!field) return;
    Object.keys(field).forEach((dep) => externals.add(dep));
  });

  return Array.from(externals);
}

/**
 * EN: Produce a ready-to-use Vite library config so packages only pass their root and overrides.
 * CN: 生成可直接复用的 Vite 库构建配置，使子包仅需传入根目录及必要覆写。
 */
export function createLibraryConfig(options: LibraryBuildOptions): UserConfigExport {
  const {
    packageRoot,
    entry = "src/index.ts",
    name,
    fileName,
    formats = ["es", "cjs"],
    additionalExternals = [],
    globals,
    dts: dtsOptions
  } = options;

  const pkg = readPackageJson(packageRoot);
  const externals = computeExternals(pkg, additionalExternals);

  return defineConfig({
    plugins: [
      // EN: Enable React Fast Refresh/JSX transforms; safe default for all UI packages.
      // CN: 启用 React Fast Refresh 与 JSX 转换，适用于所有 UI 包的默认配置。
      react(),
      dts({
        // EN: Restrict type generation to source files so tests/docs don't pollute the bundle.
        // CN: 仅包含源码目录，防止测试或文档类型混入输出。
        include: ["src"],
        // EN: Point to per-package tsconfig to respect path aliases and compiler options.
        // CN: 指向包级 tsconfig，确保路径别名与编译选项生效。
        // tsConfigFilePath: path.resolve(packageRoot, "tsconfig.json"),
        // EN: Emit an entry in package.json#types automatically when publishing bundles.
        // CN: 自动插入 types 入口，发布时无需手动维护。
        insertTypesEntry: true,
        // EN: Keep the DTS rollup aligned with code rollup outputs for multi-format builds.
        // CN: 让 DTS 打包与代码打包保持一致，适配多格式输出。
        rollupTypes: true,
        ...dtsOptions
      })
    ],
    build: {
      lib: {
        // EN: Resolve entry relative to package root so shared helper remains reusable.
        // CN: 以包根目录解析入口，确保该工具在不同包间复用。
        entry: path.resolve(packageRoot, entry),
        // EN: Fallback to package name when no explicit global is provided.
        // CN: 若未指定全局变量名则默认使用 package 名称。
        name: name ?? pkg.name,
        // EN: Default dual-format output keeps compatibility with bundlers and Node.
        // CN: 默认的双格式输出兼容主流打包器与 Node 环境。
        formats,
        // EN: Generate predictable file names (index.mjs/index.js) so downstream tooling can rely on them.
        // CN: 生成可预测的文件名（index.mjs/index.js），方便下游工具依赖。
        fileName: fileName ?? ((format: string) => (format === "es" ? "index.mjs" : "index.js"))
      },
      // EN: Always emit sourcemaps to aid debugging when packages are consumed unbundled.
      // CN: 始终输出源码映射，方便在未二次打包的场景下调试。
      sourcemap: true,
      // EN: Clean output folder before each build to avoid stale artefacts.
      // CN: 构建前清空输出目录，防止旧产物残留。
      emptyOutDir: true,
      rollupOptions: {
        // EN: Respect manifest-derived externals so host applications keep control of shared deps.
        // CN: 使用 manifest 推导出的 external，确保宿主应用掌控共享依赖。
        external: externals,
        output: {
          // EN: Merge default React/Three globals with caller-specified overrides for UMD builds.
          // CN: 将默认的 React/Three 全局变量与调用方覆写合并，满足 UMD 场景。
          globals: {
            ...DEFAULT_GLOBALS,
            ...globals
          }
        }
      }
    }
  });
}
