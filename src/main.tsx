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

// Some stripped-down browsers and page renderers have no matchMedia. Components that ask it
// should get "no match" there and keep working.
if (typeof window.matchMedia !== "function") {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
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
const trimSlash = (path: string) => path.replace(/\/+$/, "");
const staticPath = window.location.pathname;
/**
 * The prerendered page, kept so that the error boundary can show it again if the app cannot run.
 * The host answers an address it has no page for with the home page, so the markup only counts
 * when its canonical address is the address in the bar.
 */
const readStaticPage = () => {
  try {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? "";
    if (trimSlash(new URL(canonical).pathname) !== trimSlash(staticPath)) return "";
    const html = mount.innerHTML;
    return /<h1[\s>]/.test(html) ? html : "";
  } catch {
    return "";
  }
};
const staticHtml = readStaticPage();

const start = () => {
  createRoot(mount).render(
    <ErrorBoundary staticHtml={staticHtml} staticPath={staticPath}>
      <App />
    </ErrorBoundary>,
  );
};
// The prerendered page stays on screen until the code for this route has loaded, however long that
// takes, so visitors never see it replaced by an empty placeholder. If the code cannot be fetched,
// the app starts anyway and the error boundary puts the prerendered page back.
if (staticHtml) preloadRoute(staticPath).then(start, start);
else start();
