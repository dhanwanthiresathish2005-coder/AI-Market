// src/utils/network.ts

export function listenNetworkStatus(onChange: (online: boolean) => void) {
  // Check current status first
  onChange(navigator.onLine);

  // Listen for connectivity changes
  window.addEventListener("online", () => onChange(true));
  window.addEventListener("offline", () => onChange(false));

  return () => {
    window.removeEventListener("online", () => onChange(true));
    window.removeEventListener("offline", () => onChange(false));
  };
}

export function isOnline(): boolean {
  return navigator.onLine;
}
