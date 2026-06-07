import { useState, useEffect } from "react";

interface SplashScreenProps {
  ready: boolean;
  minDuration?: number;
}

export function SplashScreen({ ready, minDuration = 1500 }: SplashScreenProps) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMinElapsed(true), minDuration);
    return () => clearTimeout(t);
  }, [minDuration]);

  useEffect(() => {
    if (ready && minElapsed && !fading) {
      setFading(true);
      const hideTimer = setTimeout(() => setVisible(false), 500);
      return () => clearTimeout(hideTimer);
    }
  }, [ready, minElapsed, fading]);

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
