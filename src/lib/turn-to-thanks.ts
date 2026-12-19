import { sweepFrom, sweepPage } from "@/components/liquid-glass/glass-sweep";

/** The wave's four colours, from its back to its front (deep, vivid, light, pale): the brand's blues. */
const BLUE = ["#1e3a8a", "#1d4ed8", "#60a5fa", "#e0e7ff"];

/**
 * Opens the thanks page behind a wave of colour: a ring out of the ballot's slide, where it was
 * slid to the end. Where no wave can play (reduced motion, no WebGL, no view transitions) the
 * page simply opens.
 */
export function turnToThanks(open: () => void) {
  const slide = document.querySelector(".ballot-actions [role=slider]");
  // The wave plays inside a view transition: the thanks page has to be there when `change` settles.
  const change = () => {
    open();
    return shown(".thanks-card");
  };
  if (slide && sweepPage({ ...sweepFrom(slide, "center"), colors: BLUE, work: Promise.resolve(), change })) return;
  open();
}

/**
 * Settles once `selector` is on the page (or after two seconds, whatever happened). Watched with a
 * MutationObserver: animation frames are held back while a view transition waits on its update.
 */
function shown(selector: string) {
  return new Promise<void>((resolve) => {
    const done = () => {
      observer.disconnect();
      clearTimeout(timer);
      resolve();
    };
    const observer = new MutationObserver(() => document.querySelector(selector) && done());
    const timer = setTimeout(done, 2000);
    observer.observe(document.body, { childList: true, subtree: true });
    if (document.querySelector(selector)) done();
  });
}
