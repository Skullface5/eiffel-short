// usage: node scripts/eiffel-stills.mjs <CompId> <outPrefix> <frame,frame,...> [scale]
// Linux port of bridge-stills.mjs: no Windows chrome path, uses Remotion's own headless shell,
// and keeps the bundle temp dir on this disk (public/ is only ~1.1 MB, so bundles are cheap).
import fs from "node:fs";
import path from "node:path";
if (!process.env.REMOTION_TMP) process.env.REMOTION_TMP = path.resolve(".remotion-tmp");
fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP;
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const [comp = "EiffelShort", prefix = "out/eiffel/x_", frames = "0", scale = "0.5", propsArg = ""] = process.argv.slice(2);
const inputProps = propsArg ? JSON.parse(propsArg) : {};
// Chrome (headless shell 158) no longer auto-falls back to software WebGL, and a GitHub runner has
// no GPU: ask for ANGLE explicitly and opt in to the SwiftShader fallback, or the canvas stays empty.
const chromiumOptions = { gl: "angle", flags: { "enable-unsafe-swiftshader": true } };
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.BRIDGE_ENTRY || "src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp, chromiumOptions, inputProps });
const onBrowserLog = (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, String(l.text).slice(0, 300)); };
fs.mkdirSync(path.dirname(prefix), { recursive: true });
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale), chromiumOptions, inputProps, timeoutInMilliseconds: 180000, onBrowserLog });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
