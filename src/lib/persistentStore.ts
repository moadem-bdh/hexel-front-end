import { useSyncExternalStore } from "react";

// A tiny store saved in localStorage, read with useSyncExternalStore.
// The server (and the first client render) uses the initial value, then React
// switches to the saved value without a hydration mismatch.
export function createPersistentStore<T>(key: string, getInitial: () => T) {
  const serverState = getInitial();
  const listeners = new Set<() => void>();
  let state: T | undefined;

  function getSnapshot(): T {
    if (state === undefined) {
      try {
        const saved = localStorage.getItem(key);
        state = saved ? JSON.parse(saved) : getInitial();
      } catch {
        state = getInitial();
      }
    }
    return state as T;
  }

  function setState(updater: (prev: T) => T) {
    state = updater(getSnapshot());
    if (state === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(state));
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function useStore() {
    return useSyncExternalStore(subscribe, getSnapshot, () => serverState);
  }

  return { useStore, setState };
}

const noopSubscribe = () => () => {};

// false on the server and during hydration, true once running in the browser
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
