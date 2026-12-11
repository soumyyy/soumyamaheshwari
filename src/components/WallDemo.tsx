"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./WallDemo.module.css";

type Props = { src: string; poster: string; title: string };

function play(video: HTMLVideoElement) {
  // Autoplay may be blocked in low power mode. Keep the play button available.
  void video.play().catch(() => {});
}

export default function WallDemo({ src, poster, title }: Props) {
  const player = useRef<HTMLVideoElement>(null);
  const preference = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = player.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    const sync = () => {
      const enabled = preference.current ?? !motion.matches;
      if (visible && !document.hidden && enabled) play(video);
      else video.pause();
    };
    const onMotionChange = () => {
      if (motion.matches && preference.current) preference.current = null;
      sync();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      sync();
    }, { threshold: 0.25 });

    const preview = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      video.poster = poster;
      preview.disconnect();
    }, { rootMargin: "500px" });
    preview.observe(video);
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", onMotionChange);
    return () => {
      preview.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", onMotionChange);
      video.pause();
    };
  }, [src, poster]);

  const toggle = () => {
    const video = player.current!;
    preference.current = video.paused;
    if (video.paused) play(video);
    else video.pause();
  };

  return (
    <div className={styles.stage}>
      <video ref={player} muted playsInline loop preload="none" src={src}
        aria-label={`${title} demo`} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className={styles.toggle} onClick={toggle}
        aria-label={`${playing ? "Pause" : "Play"} ${title} demo`}>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={playing ? "M3 2h3.5v12H3zm6.5 0H13v12H9.5z" : "M4 2l10 6-10 6z"} />
        </svg>
      </button>
    </div>
  );
}
