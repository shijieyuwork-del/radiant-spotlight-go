import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackEvent, trackPageView } from "@/lib/analytics";

const SCROLL_MARKS = [
  [25, "scroll_25"],
  [50, "scroll_50"],
  [75, "scroll_75"],
  [90, "scroll_90"],
] as const;

const AnalyticsRouteTracker = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    const onConsent = (event: Event) => {
      if ((event as CustomEvent<string>).detail === "granted") trackPageView(pathname);
    };
    window.addEventListener("ca:analytics-consent", onConsent);
    return () => window.removeEventListener("ca:analytics-consent", onConsent);
  }, [pathname]);

  // How far down each page visitors get: one event per mark, per page view.
  useEffect(() => {
    const sent = new Set<number>();
    let frame = 0;
    const check = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable < 200) return;
      const depth = (window.scrollY / scrollable) * 100;
      for (const [mark, name] of SCROLL_MARKS) {
        if (depth >= mark && !sent.has(mark) && trackEvent(name)) sent.add(mark);
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return null;
};

export default AnalyticsRouteTracker;
