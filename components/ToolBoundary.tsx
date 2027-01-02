"use client";
import { Component, type ReactNode } from "react";

// Keeps one broken tool from taking the whole page down. The title, description and guide stay visible,
// and the visitor (or a search-engine renderer) sees a clear message instead of "Application error".
type Props = { children: ReactNode; name?: string };
type State = { failed: boolean };

export default class ToolBoundary extends Component<Props, State> {
  state: State = { failed: false };
  static getDerivedStateFromError(): State { return { failed: true }; }
  componentDidCatch(error: unknown) {
    // An old cached script after a site update shows up as a chunk-loading error: one automatic reload fixes it.
    const msg = String((error as Error)?.message ?? error), name = String((error as Error)?.name ?? "");
    if (/ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/i.test(msg + " " + name)) {
      try { if (!sessionStorage.getItem("tb:reloaded")) { sessionStorage.setItem("tb:reloaded", "1"); location.reload(); } } catch { /* storage blocked */ }
    }
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
        <p className="font-medium">{this.props.name ? `${this.props.name} could not start in this browser.` : "This tool could not start in this browser."}</p>
        <p className="mt-1">Try reloading the page, or use an up-to-date version of Chrome, Edge, Firefox or Safari.</p>
        <button className="btn mt-3" onClick={() => this.setState({ failed: false })}>Try again</button>
      </div>
    );
  }
}
