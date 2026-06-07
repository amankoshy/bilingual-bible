import { useState, useEffect } from "react";

export function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 1500);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 2000);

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
        alt="App Logo"
        className="mb-6 h-32 w-32 object-contain md:h-40 md:w-40"
      />
      <p className="text-center text-lg font-bold tracking-wider text-[hsl(var(--foreground))] md:text-xl">
        MADE BY AMAN KOSHY
      </p>
    </div>
  );
}
