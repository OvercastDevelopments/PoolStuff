"use client";

import { useSyncExternalStore } from "react";

/**
 * True only on a device that can actually place a phone call.
 *
 * On a desktop a `tel:` link either does nothing at all or hands the click to
 * whatever VoIP app happens to be installed, which is worse than showing the
 * number as plain text. So phone numbers are only rendered as links where
 * tapping one will really open a dialler.
 *
 * "(hover: none) and (pointer: coarse)" is the standard touch-primary test:
 * phones and tablets match it, while a laptop with a touchscreen does not,
 * because it still reports a hovering pointer.
 *
 * useSyncExternalStore (rather than useState + useEffect) keeps this free of
 * hydration mismatches and of the setState-in-effect pattern the project's
 * eslint config rejects. The server snapshot is `false`, so the markup
 * degrades to plain text when JavaScript has not run.
 */
const TOUCH_PRIMARY = "(hover: none) and (pointer: coarse)";

function subscribe(onStoreChange: () => void) {
  const mq = window.matchMedia(TOUCH_PRIMARY);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

const getSnapshot = () => window.matchMedia(TOUCH_PRIMARY).matches;
const getServerSnapshot = () => false;

export function useCanDial(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
