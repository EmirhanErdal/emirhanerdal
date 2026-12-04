import { useSyncExternalStore } from "react";

// false in the prerendered HTML and during hydration, true once the app runs in the browser. Lets time- or
// browser-dependent text appear after hydration without a mismatch.
const bos = () => () => {};
export const useIstemci = () => useSyncExternalStore(bos, () => true, () => false);
