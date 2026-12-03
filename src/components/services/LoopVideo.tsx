"use client";

import { useEffect, useRef, useState } from "react";

type LoopVideoProps = {
  src: string;
  className?: string;
  poster?: string;
};

export function LoopVideo({ src, className = "", poster }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(Boolean(entry?.isIntersecting));
      },
      { rootMargin: "200px", threshold: 0.01 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (inView) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [inView]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      onLoadedData={() => {
        setReady(true);
        if (inView) ref.current?.play().catch(() => {});
      }}
      className={`${className} ${ready ? "opacity-100" : "opacity-0"} transition-opacity duration-700`}
    />
  );
}
