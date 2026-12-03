import { useCallback, useSyncExternalStore } from "react";

// Medya sorgusu. Önceden çizimde (ve hidrasyonda) false döner; tarayıcıda hemen gerçek değere geçer.
export const useMediaQuery = (query) => {
  const abone = useCallback((bildir) => {
    if (typeof window === "undefined" || !window.matchMedia) return () => {};
    const mql = window.matchMedia(query);
    mql.addEventListener("change", bildir);
    return () => mql.removeEventListener("change", bildir);
  }, [query]);
  const anlik = () => (typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(query).matches : false);
  return useSyncExternalStore(abone, anlik, () => false);
};

export const useIsMobile = () => useMediaQuery("(max-width: 767px)");

export const usePrefersReducedMotion = () =>
  useMediaQuery("(prefers-reduced-motion: reduce)");
