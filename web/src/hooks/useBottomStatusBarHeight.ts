import { useLayoutEffect, useState } from "react";

/** The Shell owns whether its address strip is shown and its safe-area height. */
export function useBottomStatusBarHeight(): number {
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    let footer: HTMLElement | null = null;
    const measure = () => setHeight(footer?.getBoundingClientRect().height ?? 0);
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    const reconcile = () => {
      const next = document.querySelector<HTMLElement>("[data-fas-status-bar]");
      if (next !== footer) {
        if (footer) resize?.unobserve(footer);
        footer = next;
        if (footer) resize?.observe(footer);
      }
      measure();
    };
    // Shell can mount its standalone-only footer after the reader mounts.
    const mutations = new MutationObserver(records => {
      const changesFooter = (node: Node) => node instanceof Element &&
        (node.matches("[data-fas-status-bar]") || !!node.querySelector("[data-fas-status-bar]"));
      if (!footer?.isConnected || records.some(record =>
        [...record.addedNodes, ...record.removedNodes].some(changesFooter))) reconcile();
    });
    mutations.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", reconcile);
    window.addEventListener("orientationchange", reconcile);
    reconcile();
    return () => {
      mutations.disconnect();
      resize?.disconnect();
      window.removeEventListener("resize", reconcile);
      window.removeEventListener("orientationchange", reconcile);
    };
  }, []);
  return height;
}
