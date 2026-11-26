import { useSyncExternalStore } from 'react'

/**
 * Minimal persisted store (no extra dependency). Used for the session, cart and the
 * mock order/address data during the UI phase.
 */
export function createStore<T>(key: string, initial: T) {
  let state: T = read()
  const listeners = new Set<() => void>()

  function read(): T {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  }

  function set(next: T | ((prev: T) => T)) {
    state = typeof next === 'function' ? (next as (p: T) => T)(state) : next
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {
      /* storage full or blocked: keep in memory */
    }
    listeners.forEach((l) => l())
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        state = read()
        listener()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  const get = () => state

  function useStore(): T
  function useStore<S>(selector: (s: T) => S): S
  function useStore<S>(selector?: (s: T) => S) {
    return useSyncExternalStore(subscribe, () => (selector ? selector(state) : state))
  }

  return { get, set, subscribe, useStore }
}
