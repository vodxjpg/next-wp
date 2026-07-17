"use client";

import Image from "next/image";
import localFont from "next/font/local";
import { useEffect, useRef, useState } from "react";

const howlingWolf = localFont({
  src: [
    { path: "../../../public/fonts/howling-wolf.woff" },
    { path: "../../../public/fonts/howling-wolf.ttf" },
  ],
  variable: "--font-howling",
  display: "swap",
});

export default function WelcomePage() {
  const [pop, setPop] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = stageRef.current?.querySelector(".particles");
    if (!layer) return;
    const emojis = ["🍃", "🍋", "🍃", "🌿", "🍋"];
    const N = 14;
    for (let i = 0; i < N; i++) {
      const p = document.createElement("div");
      p.className = "particle";
      p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      p.style.left = `${5 + Math.random() * 90}%`;
      p.style.fontSize = `${14 + Math.random() * 16}px`;
      const dur = 7 + Math.random() * 7;
      p.style.animationDuration = `${dur}s`;
      p.style.animationDelay = `${-Math.random() * dur}s`;
      layer.appendChild(p);
    }
    return () => {
      layer.innerHTML = "";
    };
  }, []);

  function poke() {
    setPop(false);
    void mascotRef.current?.offsetWidth;
    setPop(true);
  }

  return (
    <main
      className={`welcome-page ${howlingWolf.variable} relative flex min-h-screen flex-col items-center justify-center overflow-x-hidden px-6 py-16 text-[var(--foreground)]`}
      style={{
        background:
          "radial-gradient(120% 90% at 50% 8%, color-mix(in oklch, var(--background), var(--accent) 14%) 0%, var(--background) 55%, color-mix(in oklch, var(--background), #000 18%) 100%)",
      }}
    >
      <header className="z-10 text-center">
        <div
          className="mb-3 text-xs font-semibold uppercase tracking-[0.42em] opacity-90"
          style={{ color: "var(--accent)" }}
        >
          Coming Soon
        </div>
        <h1
          className="text-5xl font-extrabold leading-none tracking-tight sm:text-7xl"
          style={{
            fontFamily: "var(--font-howling), var(--font-geist-sans), system-ui, sans-serif",
            background:
              "linear-gradient(180deg, var(--foreground) 0%, var(--accent) 140%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            textShadow: "0 2px 30px color-mix(in oklch, var(--accent) 25%, transparent)",
          }}
          >
          LEMON <span className="leaf">GORILLA</span>
        </h1>
      </header>

      <div
        ref={stageRef}
        className="stage relative mt-2 flex w-[min(560px,92vw)] items-end justify-center"
      >
        <div className="aura" />
        <div className="particles pointer-events-none absolute inset-0 z-[1] overflow-hidden" />
        <div
          ref={mascotRef}
          onClick={poke}
          className={`mascot-wrap relative z-[3] flex h-full w-full cursor-pointer items-end justify-center ${
            pop ? "pop" : ""
          } mode-bounce`}
          title="Give him a poke"
        >
          <Image
            src="/gorilla.png"
            alt="Brand mascot"
            width={480}
            height={480}
            priority
            className="mascot h-auto w-[88%] object-contain"
          />
        </div>
        <div className="shadow" />
      </div>

    </main>
  );
}
