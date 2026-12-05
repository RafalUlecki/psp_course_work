import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { buildSync } from "esbuild";
import { defineConfig, loadEnv, type Plugin } from "vite";

import manifestSource from "./manifest.src.json";

const MANIFEST_VERSION = manifestSource.version;

const resolveHostedOrigin = (
  appBase: string,
  placeholder: string,
): string => {
  const origin = new URL(appBase).origin;

  if (origin.startsWith("http://localhost")) {
    return placeholder;
  }

  return `${origin}/*`;
};

const hostPermissionPatterns = (
  apiBase: string,
  webAppBase: string,
): string[] => {
  const patterns = new Set<string>([
    "http://localhost:3000/*",
    "http://127.0.0.1:3000/*",
  ]);

  for (const base of [apiBase, webAppBase]) {
    try {
      patterns.add(`${new URL(base).origin}/*`);
    } catch {
      // ignore invalid env URL
    }
  }

  return [...patterns];
};

const writeManifestPlugin = (apiBase: string, webAppBase: string): Plugin => ({
  name: "write-extension-manifest",
  closeBundle() {
    const distDir = resolve(__dirname, "dist");
    mkdirSync(distDir, { recursive: true });

    const manifest = JSON.parse(
      readFileSync(resolve(__dirname, "manifest.src.json"), "utf8"),
    ) as {
      host_permissions: string[];
      externally_connectable: { matches: string[] };
    };

    const hostedApiMatch = resolveHostedOrigin(
      apiBase,
      "https://YOUR_HOSTED_API_ORIGIN.example/*",
    );
    const hostedWebMatch = resolveHostedOrigin(
      webAppBase,
      "https://YOUR_HOSTED_WEB_ORIGIN.example/*",
    );

    manifest.host_permissions = [
      ...new Set([
        ...hostPermissionPatterns(apiBase, webAppBase),
        ...(hostedApiMatch.startsWith("http") &&
        !hostedApiMatch.includes("YOUR_HOSTED")
          ? [hostedApiMatch]
          : []),
      ]),
    ];
    manifest.externally_connectable.matches = [
      ...new Set([
        "http://localhost:*/*",
        "http://127.0.0.1:*/*",
        ...(hostedWebMatch.startsWith("http") &&
        !hostedWebMatch.includes("YOUR_HOSTED")
          ? [hostedWebMatch]
          : []),
      ]),
    ];

    writeFileSync(
      resolve(distDir, "manifest.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
    );

    const contentPath = resolve(distDir, "content.js");
    const bundledContent = readFileSync(contentPath, "utf8");
    const wrappedContent = `(() => {
  const frameTag = window.top === window ? "top" : "frame";
  console.info("[Hoverate] content script injected (" + frameTag + ")", location.href);
  try {
${bundledContent}
    console.info("[Hoverate] content.js main bundle executed");
  } catch (hoverateContentLoadError) {
    console.error(
      "[Hoverate] content.js failed during load",
      hoverateContentLoadError,
    );
  }
})();
`;
    writeFileSync(contentPath, wrappedContent);

    copyFileSync(
      resolve(__dirname, "options.html"),
      resolve(distDir, "options.html"),
    );
  },
});

const bundleBackgroundPlugin = (
  apiBase: string,
  webAppBase: string,
  extensionApiKey: string,
): Plugin => ({
  name: "bundle-background",
  closeBundle() {
    buildSync({
      entryPoints: [resolve(__dirname, "src/background.ts")],
      outfile: resolve(__dirname, "dist/background.js"),
      bundle: true,
      format: "iife",
      target: "chrome114",
      define: {
        "import.meta.env.VITE_HIT_RATE_API_BASE": JSON.stringify(apiBase),
        "import.meta.env.VITE_WEB_APP_BASE": JSON.stringify(webAppBase),
        "import.meta.env.VITE_EXTENSION_API_KEY": JSON.stringify(extensionApiKey),
      },
    });
  },
});

const bundleOptionsPlugin = (devOptions: boolean): Plugin => ({
  name: "bundle-options",
  closeBundle() {
    buildSync({
      entryPoints: [resolve(__dirname, "src/options.ts")],
      outfile: resolve(__dirname, "dist/options.js"),
      bundle: true,
      format: "iife",
      target: "chrome114",
      define: {
        __PROPHOVER_EXTENSION_VERSION__: JSON.stringify(MANIFEST_VERSION),
        __PROPHOVER_DEV_OPTIONS__: JSON.stringify(devOptions),
      },
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, "VITE_");
  const apiBase = env.VITE_HIT_RATE_API_BASE || "http://localhost:3000";
  const webAppBase = env.VITE_WEB_APP_BASE || apiBase;
  const extensionApiKey = env.VITE_EXTENSION_API_KEY ?? "";
  const devOptions = mode !== "production";

  return {
    plugins: [
      react(),
      bundleBackgroundPlugin(apiBase, webAppBase, extensionApiKey),
      bundleOptionsPlugin(devOptions),
      writeManifestPlugin(apiBase, webAppBase),
    ],
    define: {
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
    build: {
      target: "chrome114",
      outDir: "dist",
      emptyOutDir: true,
      rollupOptions: {
        input: {
          content: resolve(__dirname, "src/content.tsx"),
        },
        output: {
          entryFileNames: "[name].js",
          chunkFileNames: "chunks/[name].js",
          format: "iife",
          inlineDynamicImports: true,
        },
      },
    },
  };
});