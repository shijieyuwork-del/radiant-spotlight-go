import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCcw, Home, AlertTriangle } from "lucide-react";

interface Props {
  children: ReactNode;
  /** The prerendered page for `staticPath`, exactly as the server delivered it. Empty when there is none. */
  staticHtml?: string;
  /** The address that `staticHtml` was built for. */
  staticPath?: string;
}

interface State {
  error: Error | null;
}

/** What replaces the failed app: the prerendered page, a fresh load of the address, or the error card. */
type Recovery = "page" | "reload" | "card";

const RELOAD_FLAG = "ca.errorBoundary.reloaded";

const COPY = {
  en: {
    title: "Something went wrong",
    body: "This page ran into a problem. Reload it, or go back to the home page.",
    reload: "Reload",
    home: "Home",
    partial: "Some features on this page did not load.",
  },
  zh: {
    title: "页面出了点问题",
    body: "页面渲染时遇到问题。请刷新重试；若仍无法恢复，请返回首页。",
    reload: "刷新",
    home: "返回首页",
    partial: "页面的部分功能没有加载出来。",
  },
};

const trimSlash = (path: string) => path.replace(/\/+$/, "");

/** A code file of the page could not be fetched: a dropped request, or a file that a newer release replaced. */
const isMissingCode = (error: Error) =>
  /dynamically imported module|Importing a module script failed|Unable to preload CSS/i.test(error.message);

/** True while this document has not been reloaded, so that one automatic reload can never become a loop. */
const notReloadedYet = () => {
  try {
    const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    return Boolean(entry) && entry.type !== "reload";
  } catch {
    return false;
  }
};

/** Development only. Session storage throws in some private modes, and then no automatic reload happens. */
const reloadFlag = {
  isSet: () => {
    try {
      return Boolean(sessionStorage.getItem(RELOAD_FLAG));
    } catch {
      return true;
    }
  },
  set: () => {
    try {
      sessionStorage.setItem(RELOAD_FLAG, "1");
    } catch {
      // Storage is not available.
    }
  },
  clear: () => {
    try {
      sessionStorage.removeItem(RELOAD_FLAG);
    } catch {
      // Storage is not available.
    }
  },
};

/**
 * Root error boundary. When the app fails, visitors and crawlers still get the page.
 * - On the address the document was loaded for, the prerendered page is shown again as delivered,
 *   with a small note that offers a reload. One dropped code file no longer costs the whole page.
 * - After an in-app navigation, a missing code file usually means that a newer release replaced it,
 *   so the address is loaded again once to pick up the current files.
 * - Anything else gets the error card.
 * In development, a stale module after a hot update (`ReferenceError: X is not defined`) reloads the page once.
 */
class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);

    // The router is gone with the app, so Back and Forward have to load their address themselves.
    window.addEventListener("popstate", this.handleReload);

    const isStaleHmr = import.meta.env.DEV && error instanceof ReferenceError && /is not defined/.test(error.message);
    if (isStaleHmr && !reloadFlag.isSet()) {
      reloadFlag.set();
      window.location.reload();
      return;
    }

    if (this.recovery(error) === "reload") window.location.reload();
  }

  componentDidMount() {
    // A first render without an error clears the development mark, so a later stale module can reload again.
    if (!this.state.error) reloadFlag.clear();
  }

  componentWillUnmount() {
    window.removeEventListener("popstate", this.handleReload);
  }

  private handleReload = () => window.location.reload();

  private recovery(error: Error): Recovery {
    const { staticHtml, staticPath } = this.props;
    if (staticHtml && staticPath !== undefined && trimSlash(window.location.pathname) === trimSlash(staticPath)) {
      return "page";
    }
    return isMissingCode(error) && notReloadedYet() ? "reload" : "card";
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const recovery = this.recovery(error);
    // The address is being loaded again: nothing to show in between.
    if (recovery === "reload") return null;

    const copy = document.documentElement.lang.toLowerCase().startsWith("zh") ? COPY.zh : COPY.en;

    if (recovery === "page") {
      return (
        <>
          <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: this.props.staticHtml ?? "" }} />
          <div
            role="status"
            data-nosnippet
            className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex justify-center px-4"
          >
            <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground shadow-lg">
              <span>{copy.partial}</span>
              <button type="button" onClick={this.handleReload} className="font-semibold underline underline-offset-4">
                {copy.reload}
              </button>
            </div>
          </div>
        </>
      );
    }

    return (
      <div className="min-h-screen grid place-items-center bg-background px-6">
        <div className="max-w-md w-full text-center glow-card rounded-3xl p-10 bg-card">
          <div className="size-14 mx-auto rounded-2xl bg-destructive/10 grid place-items-center">
            <AlertTriangle className="size-6 text-destructive" />
          </div>
          <h1 className="font-display text-2xl font-semibold mt-5">{copy.title}</h1>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{copy.body}</p>
          {import.meta.env.DEV && (
            <pre className="mt-4 text-left text-xs bg-muted rounded-xl p-3 overflow-auto max-h-32">{error.message}</pre>
          )}
          <div className="flex gap-3 justify-center mt-6">
            <Button onClick={this.handleReload} className="rounded-full">
              <RefreshCcw className="size-4 mr-1.5" /> {copy.reload}
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <a href="/">
                <Home className="size-4 mr-1.5" /> {copy.home}
              </a>
            </Button>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
