import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/nunito-sans";
import "@/components/home/cinematic-hero.css";
import App, { preloadRoute } from "./App.tsx";
import ErrorBoundary from "./components/ErrorBoundary";
import "./index.css";
import "./city-index-cta.css";
import "@/components/home/platform/platform-home.css";
import { bootstrapAnalytics } from "@/lib/analytics";

// 开发模式下，HMR 替换模块时若导出结构变化（新增/删除/重命名组件），
// 旧的引用关系会让应用进入陈旧状态 —— 直接整页刷新，拿到一致的模块图。
if (import.meta.hot) {
  import.meta.hot.on("vite:beforeUpdate", () => {
    // 交给 Vite 常规 HMR；真正出错时由 ErrorBoundary 捕获并自动刷新。
  });
  window.addEventListener("vite:preloadError", () => {
    window.location.reload();
  });
}

bootstrapAnalytics();

// Discourage saving case photos and videos: no right-click menu, no dragging, no
// long-press save, and no download button on videos. Admin pages are left alone.
const isAdminPath = () => window.location.pathname.startsWith("/admin");
const isMedia = (target: EventTarget | null) =>
  target instanceof HTMLImageElement || target instanceof HTMLVideoElement || target instanceof HTMLCanvasElement;
document.addEventListener(
  "contextmenu",
  (event) => {
    if (!isAdminPath() && isMedia(event.target)) event.preventDefault();
  },
  true,
);
document.addEventListener(
  "dragstart",
  (event) => {
    if (!isAdminPath() && isMedia(event.target)) event.preventDefault();
  },
  true,
);
const protectVideos = (root: ParentNode) => {
  if (isAdminPath()) return;
  root.querySelectorAll?.("video").forEach((video) => {
    video.setAttribute("controlsList", "nodownload noremoteplayback");
    video.setAttribute("disablePictureInPicture", "");
  });
};
const mediaGuardStyle = document.createElement("style");
mediaGuardStyle.textContent =
  "img,video{-webkit-user-drag:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}";
document.head.appendChild(mediaGuardStyle);
protectVideos(document);
new MutationObserver((records) => {
  for (const record of records)
    record.addedNodes.forEach((node) => {
      if (node instanceof HTMLVideoElement) protectVideos(node.parentNode ?? document);
      else if (node instanceof Element) protectVideos(node);
    });
}).observe(document.documentElement, { childList: true, subtree: true });

const mount = document.getElementById("root")!;
let started = false;
const start = () => {
  if (started) return;
  started = true;
  createRoot(mount).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>,
  );
};
// The prerendered page stays on screen until this route’s code has loaded,
// so visitors never see it replaced by an empty placeholder.
preloadRoute(window.location.pathname).then(start, start);
window.setTimeout(start, 4000);
