const STORAGE_KEY = "mhb_device_token";

function createToken(): string {
  if (typeof window === "undefined") {
    throw new Error("device token can only be accessed in browser");
  }

  const webCrypto = window.crypto;
  if (webCrypto && typeof webCrypto.randomUUID === "function") {
    return webCrypto.randomUUID().replace(/-/g, "");
  }

  if (webCrypto && typeof webCrypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    webCrypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
}

export function ensureDeviceToken(): string {
  if (typeof window === "undefined") {
    throw new Error("device token can only be accessed in browser");
  }

  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (existing && existing.length >= 12) {
    return existing;
  }

  const token = createToken();
  window.localStorage.setItem(STORAGE_KEY, token);
  return token;
}
