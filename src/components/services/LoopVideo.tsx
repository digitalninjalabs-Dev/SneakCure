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
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        if (visible) {
          setShouldLoad(true);
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "160px", threshold: 0.05 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      src={shouldLoad ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      onLoadedData={() => setReady(true)}
      className={`${className} ${ready ? "opacity-100" : "opacity-0"} transition-opacity duration-700`}
    />
  );
}
