import { useMemo, useSyncExternalStore } from "react";

const TICK_MS = 250;

function subscribeToClock(onChange: () => void) {
  const id = window.setInterval(onChange, TICK_MS);
  return () => window.clearInterval(id);
}

/**
 * Current time in `timeZone` as HH:MM:SS, ticking every second.
 *
 * `useSyncExternalStore` keeps server and client markup consistent: the server (and the first
 * client render) show a fixed placeholder, so there is no hydration mismatch from differing clocks.
 * The store is polled at 250 ms so the display never lags a full second behind.
 */
export function useLocalTime(timeZone: string) {
  const format = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      }),
    [timeZone],
  );

  return useSyncExternalStore(
    subscribeToClock,
    () => format.format(new Date()),
    () => "--:--:--",
  );
}
