"use client";

import { useEffect, useRef, useState } from "react";
import s from "./Home.module.css";

export default function MotionToggle({ pause, resume }: { pause: string; resume: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const hero = button.current?.closest("section");
    if (!hero || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <button
      type="button"
      ref={button}
      className={s.motion}
      data-motion={paused || !visible ? "paused" : "running"}
      aria-label={paused ? resume : pause}
      title={paused ? resume : pause}
      onClick={() => setPaused(!paused)}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        {paused ? (
          <path d="M6 4.5Q6 2.5 8 3.6L20 11Q21.5 12 20 13L8 20.4Q6 21.5 6 19.5Z" />
        ) : (
          <path d="M5 5a2.5 2.5 0 0 1 5 0v14a2.5 2.5 0 0 1-5 0Zm9 0a2.5 2.5 0 0 1 5 0v14a2.5 2.5 0 0 1-5 0Z" />
        )}
      </svg>
    </button>
  );
}
