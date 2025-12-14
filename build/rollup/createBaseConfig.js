import babel from "@rollup/plugin-babel";
import commonjs from "@rollup/plugin-commonjs";
import json from "@rollup/plugin-json";
import resolve from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import typescript from "rollup-plugin-typescript2";

// EN: Standard extension globs consumed by both Rollup resolve and Babel.
// CN: 供 Rollup resolve 与 Babel 共同使用的标准扩展名列表。
const DEFAULT_EXTENSIONS = [".ts", ".tsx", ".mjs", ".js", ".jsx", ".json"];

/**
 * EN: Builds a shared Rollup recipe so every package compiles with identical defaults.
 * CN: 构建统一的 Rollup 配置模板，确保所有子包使用一致的构建默认值。
 */
export function createBaseConfig({
  input,
  output,
  external = [],
  tsconfig = "tsconfig.json",
  extensions = DEFAULT_EXTENSIONS,
  declarationDir,
  minify = false
}) {
  /**
   * EN: Parameters document the knobs we expose to package-level configs.
   *     input/output map to Rollup core fields; others toggle shared plugins.
   * CN: 这些参数说明了我们对包级构建暴露的调节项；input/output 对应 Rollup 核心字段，其它用于控制公共插件。
   */
  return {
    // EN: Entry file for Rollup to start bundling from.
    // CN: Rollup 的打包入口文件。
    input,
    // EN: External dependencies that should stay unresolved in the bundle.
    // CN: 应保留为 external、不被打包的依赖列表。
    external,
    plugins: [
      // EN: Allow importing JSON metadata (e.g. shader manifests) without extra loaders.
      // CN: 允许直接导入 JSON 元数据（如着色器清单），无需额外 loader。
      json(),
      // EN: Resolve Node-style modules and honour the "browser" field for web bundles.
      // CN: 解析 Node 风格模块，同时支持 "browser" 字段以适配浏览端打包。
      resolve({ extensions, browser: true }),
      // EN: Enable CommonJS interop so legacy deps are transformed into ES modules.
      // CN: 支持 CommonJS 依赖转换为 ES 模块，兼容旧版依赖。
      commonjs(),
      // EN: Transpile TypeScript with project tsconfig; disable declaration emit here because DTS rollups run separately.
      // CN: 使用项目 tsconfig 转译 TypeScript；声明文件由独立 DTS 构建生成，因此此处禁用。
      typescript({
        tsconfig,
        // EN: Honor declarationDir only when explicitly provided by caller.
        // CN: 仅在调用方指定时才启用 tsconfig 中的 declarationDir。
        useTsconfigDeclarationDir: Boolean(declarationDir),
        // EN: Clear cache between builds to prevent stale diagnostics.
        // CN: 清理缓存，避免旧的诊断结果干扰构建。
        clean: true,
        tsconfigOverride: {
          compilerOptions: {
            // EN: Disable declaration emit here; DTS rollup handles it separately.
            // CN: 在此禁用声明输出，由 DTS rollup 单独生成。
            declaration: false,
            // EN: Reset declarationDir so TypeScript doesn't mirror files into dist twice.
            // CN: 重置 declarationDir，防止 TypeScript 再次拷贝到 dist。
            declarationDir: undefined,
            // EN: Skip declaration maps because consumers rarely need source mapping for d.ts bundles.
            // CN: 关闭声明文件映射，通常无需为 d.ts 提供源映射。
            declarationMap: false,
            // EN: Disallow importing .ts extensions directly to keep bundle resolution predictable.
            // CN: 禁止直接导入 .ts 扩展，保持打包解析的可预期性。
            allowImportingTsExtensions: false,
            // EN: Ensure JS output is still emitted instead of declaration-only builds.
            // CN: 保持输出 JS 代码，避免仅生成声明文件。
            emitDeclarationOnly: false,
            // EN: Keep emitter active so Rollup receives JS output; paired with emitDeclarationOnly above.
            // CN: 保持编译器仍然产出 JS，否则 Rollup 将无文件可处理。
            noEmit: false,
            // EN: Disable composite/incremental caches to simplify rollup-plugin-typescript2 state.
            // CN: 关闭 composite/incremental，简化 rollup-plugin-typescript2 的状态管理。
            composite: false,
            incremental: false,
            // EN: Root directory set to project root so relative paths resolve correctly.
            // CN: 将根目录设为项目根，以保证相对路径正确解析。
            rootDir: ".",
            // EN: Match Node-style module resolution, aligning with most bundler expectations.
            // CN: 使用 Node 风格模块解析，与主流打包器保持一致。
            moduleResolution: "node",
            // EN: Provide default path aliases mirroring tsconfig to keep imports working in Rollup.
            // CN: 复用 tsconfig 中的路径别名，确保 Rollup 阶段的导入路径正常。
            paths: {
              "@/*": ["./src/*"],
              "@lucky-boy/*": ["../*/dist", "../*/dist/index", "../*/dist/index.d.ts"]
            },
            // EN: Allow default imports from CommonJS modules for smoother interop.
            // CN: 允许从 CommonJS 模块默认导入，提升互操作性。
            allowSyntheticDefaultImports: true,
            // EN: Enable ES module interop to harmonise default/named exports.
            // CN: 开启 ES 模块互操作，统一默认与具名导出的行为。
            esModuleInterop: true,
            // EN: Clear automatic type inclusions; packages opt-in via their own tsconfig if needed.
            // CN: 清空自动注入的类型声明，必要时由包级 tsconfig 自行指定。
            types: []
          }
        }
      }),
      // EN: Apply Babel after TypeScript to support JSX transforms and future JS syntax.
      // CN: 在 TypeScript 之后应用 Babel，统一处理 JSX 与前沿 JS 语法。
      babel({
        extensions,
        babelHelpers: "bundled",
        exclude: "node_modules/**"
      }),
      // EN: Optional minifier for distribution builds; opt-in to avoid slow dev builds.
      // CN: 可选的压缩步骤，仅在需要发布时开启，避免开发构建变慢。
      minify ? terser() : null
    ].filter(Boolean),
    // EN: Output targets (ESM/CJS) provided by the caller's package config.
    // CN: 由包级配置传入的输出目标（如 ESM/CJS）。
    output,
    onwarn(warning, warn) {
      // EN: Silence noisy Rollup warnings we already account for (e.g. this === undefined in modules, circular deps from index barrels).
      // CN: 忽略已知且可接受的警告（如 ESM 中 this === undefined、索引文件导致的循环依赖）。
      if (warning.code === "THIS_IS_UNDEFINED") return;
      if (warning.code === "CIRCULAR_DEPENDENCY") return;
      warn(warning);
    }
  };
}

// EN: Re-export so callers can keep extension lists in sync without duplicating arrays.
// CN: 重新导出，便于调用方复用并保持扩展名列表一致。
export const ROLLUP_EXTENSIONS = DEFAULT_EXTENSIONS;
