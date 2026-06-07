import { useState, useEffect } from "react";

export function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 3000);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 3500);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white transition-opacity duration-500"
      style={{ opacity: fading ? 0 : 1 }}
    >
      <img
        src="/logo.png"
        alt="Bilingual Bible Logo"
        className="mb-6 h-40 w-40 object-contain md:h-52 md:w-52"
      />
      <h1 className="mb-2 text-center text-3xl font-bold tracking-wide text-[hsl(var(--foreground))] md:text-4xl">
        BILINGUAL BIBLE
      </h1>
      <p className="text-center text-sm font-bold tracking-wider text-[hsl(var(--muted-foreground))] md:text-base">
        MADE BY AMAN KOSHY
      </p>
    </div>
  );
}
