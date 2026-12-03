// Kartviziti her yerden açmak için (menü, iletişim kartı, alt bilgi, terminal). Pencereyi MenuCubugu dinler.
export const KARTVIZIT_OLAYI = "a-kartvizit";
export const kartvizitAc = () => window.dispatchEvent(new Event(KARTVIZIT_OLAYI));
