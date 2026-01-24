import react from "@vitejs/plugin-react";
import fs from "fs";
import { resolve } from "path";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

const pagesDir = resolve(__dirname, "src/pages");
const pages = fs.readdirSync(pagesDir).filter((name) => {
  return fs.statSync(resolve(pagesDir, name)).isDirectory();
});

const input = pages.reduce(
  (acc, page) => {
    acc[page] = resolve(pagesDir, page, "index.html");
    return acc;
  },
  {} as Record<string, string>
);

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const isDev = command === "serve";

  return {
    base: "./",
    resolve: {
      alias: isDev
        ? {
            "@lucky-boy/lottery-mars": resolve(__dirname, "../packages/lottery-mars/src/index.ts"),
            "@lucky-boy/lottery-helix": resolve(__dirname, "../packages/lottery-helix/src/index.ts"),
            "@lucky-boy/lottery-grid": resolve(__dirname, "../packages/lottery-grid/src/index.ts"),
            "@lucky-boy/lottery-table": resolve(__dirname, "../packages/lottery-table/src/index.ts"),
            "@lucky-boy/lottery-ui": resolve(__dirname, "../packages/lottery-ui/src/index.ts")
          }
        : {}
    },
    server: {
      host: true,
      port: 8080,
      strictPort: false,
      open: true,
      hmr: {
        host: "0.0.0.0"
      }
    },
    plugins: [
      react(),
      isDev && tsconfigPaths(),
      {
        name: "html-template",
        enforce: "pre",
        load(id) {
          if (id.endsWith(".html") && id.includes("src/pages/")) {
            const match = id.match(/src\/pages\/(.+)\/index\.html$/);
            if (match) {
              const pageName = match[1];
              const template = fs.readFileSync(resolve(__dirname, "public/index.html"), "utf-8");
              return template.replace(/\/src\/pages\/index\/main\.tsx/, `/src/pages/${pageName}/main.tsx`);
            }
          }
        }
      },
    {
      name: "print-page-urls",
      configureServer(server) {
        server.httpServer?.on("listening", () => {
          setTimeout(() => {
            const resolvedUrls = server.resolvedUrls;
            if (resolvedUrls) {
              console.log("\n  \x1b[32m\x1b[1mAvailable Pages:\x1b[0m");

              if (resolvedUrls.local.length > 0) {
                console.log("  \x1b[1mLocal:\x1b[0m");
                resolvedUrls.local.forEach((url) => {
                  const cleanUrl = url.endsWith("/") ? url.slice(0, -1) : url;
                  pages.forEach((page) => {
                    const path = page === "index" ? "/" : `/${page}`;
                    console.log(`  \x1b[32m➜\x1b[0m  \x1b[36m${cleanUrl}${path}\x1b[0m`);
                  });
                });
              }

              if (resolvedUrls.network.length > 0) {
                console.log("\n  \x1b[1mNetwork:\x1b[0m");
                resolvedUrls.network.forEach((url) => {
                  const cleanUrl = url.endsWith("/") ? url.slice(0, -1) : url;
                  pages.forEach((page) => {
                    const path = page === "index" ? "/" : `/${page}`;
                    console.log(`  \x1b[32m➜\x1b[0m  \x1b[36m${cleanUrl}${path}\x1b[0m`);
                  });
                });
              }
              console.log("");
            }
          }, 100);
        });
      }
    },
    {
      name: "rewrite-middleware",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === "/" || req.url === "/index.html") {
            req.url = "/src/pages/index/index.html";
          } else {
            const match = req.url?.match(/^\/([^/]+)\/?$/);
            if (match) {
              const pageName = match[1];
              if (pages.includes(pageName) && pageName !== "index") {
                req.url = `/src/pages/${pageName}/index.html`;
              }
            }
          }
          next();
        });
      }
    },
    {
      name: "flatten-html-output",
      enforce: "post",
      generateBundle(options, bundle) {
        for (const [fileName, asset] of Object.entries(bundle)) {
          if (fileName.endsWith(".html") && fileName.includes("src/pages/")) {
            const match = fileName.match(/src\/pages\/(.+)\/index\.html$/);
            if (match) {
              const pageName = match[1];
              const newFileName = pageName === "index" ? "index.html" : `${pageName}.html`;

              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (asset as any).fileName = newFileName;

              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              if (typeof (asset as any).source === "string") {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (asset as any).source = (asset as any).source.replace(/\.\.\/\.\.\/\.\.\/assets\//g, "./assets/");
              }

              delete bundle[fileName];
              bundle[newFileName] = asset;
            }
          }
        }
      }
    }
  ],
  build: {
    rollupOptions: {
      input
    }
  }
};
});
