"use client";
import { useEffect, useRef, useState } from "react";
import type { LookPin } from "@/lib/looks";
import CatalogImage from "../ui/CatalogImage";
import { cx } from "../ui/controls";
import LookDots from "./LookDots";

/** Whether this browser should play a banner film: not on saver or very slow connections, nor for shoppers who ask for less motion. */
function filmAllowed() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !(connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? ""));
}

/**
 * A banner's picture, or its film: muted, looping and playing in place, over the picture,
 * which shows until the film can play and instead of it where films don't suit (see
 * filmAllowed). Moving pictures can always be paused. A picture's tagged pieces (shop the look)
 * show as dots on it, never over the film, whose frames needn't match the picture: a banner with
 * tagged pieces plays its film once, then fades back to the picture and its dots.
 */
export default function HeroMedia({
  image,
  video,
  alt,
  sizes,
  priority,
  className = "object-cover",
  parallax,
  looks,
}: {
  image?: string | null;
  video?: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Drift speed in cinematic designs (Motion.tsx). */
  parallax?: number;
  /** The picture's tagged pieces. */
  looks?: LookPin[];
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [play, setPlay] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const once = !!looks?.length;
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (video && filmAllowed()) setPlay(true);
  }, [video]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  return (
    <>
      {image ? (
        <CatalogImage src={image} alt={alt} fill priority={priority} fetchPriority={priority ? "high" : undefined} sizes={sizes} className={className} data-parallax={parallax} />
      ) : (
        <span aria-hidden className="absolute inset-0 bg-bone" />
      )}
      {image && !play && looks && looks.length > 0 && <LookDots pins={looks} parallax={parallax} settle={className.includes("hero-settle")} />}
      {play && video && (
        <>
          <video
            ref={ref}
            src={video}
            muted
            loop={!once}
            playsInline
            autoPlay
            preload="auto"
            aria-hidden
            onCanPlay={() => setReady(true)}
            onError={() => setPlay(false)}
            onEnded={() => {
              // Played once: fade back to the picture, then hand over to its dots.
              setEnded(true);
              window.setTimeout(() => setPlay(false), 700);
            }}
            data-parallax={parallax}
            className={cx("absolute inset-0 size-full transition-opacity duration-700", className, ready && !ended ? "opacity-100" : "opacity-0")}
          />
          {!ended && (
            <button
              type="button"
              onClick={toggle}
              aria-pressed={paused}
              aria-label="Pause the film"
              className="absolute right-4 bottom-4 z-10 grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/60"
            >
              <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden>
                {paused ? <path d="M3 1.5v9l7.5-4.5z" /> : <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />}
              </svg>
            </button>
          )}
        </>
      )}
    </>
  );
}
