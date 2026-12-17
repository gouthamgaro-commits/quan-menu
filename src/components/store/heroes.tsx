import Link from "next/link";
import type { CSSProperties } from "react";
import type { HeroStyle } from "@/lib/designs";
import type { LookPin } from "@/lib/looks";
import type { HeroSlide } from "@/lib/types";
import { safeHref } from "@/lib/urls";
import CatalogImage from "../ui/CatalogImage";
import { buttonClass, cx } from "../ui/controls";
import { ArrowRight } from "../ui/icons";
import HeroMedia from "./HeroMedia";
import LookDots from "./LookDots";
import OrbitRing from "./OrbitRing";
import RansomWords from "./RansomWords";
import Rise from "./Rise";

// The home page's main banner, in each design's hero style (lib/designs.ts). Each works from
// the same banner (Settings › Homepage), plays its film where the style has room for one, and
// has a version for stores without a banner yet. The full-screen styles open the page with a
// zoom in cinematic designs (data-zoom, Motion.tsx): as the shopper scrolls, the banner moves at
// half speed under the page while its picture zooms in and its words float away.

interface HeroProps {
  variant: HeroStyle;
  slide?: HeroSlide;
  storeName: string;
  tagline: string;
  /** More pictures for styles that use several (promotions, departments). */
  extras?: (string | null | undefined)[];
  /** Product photos, for styles that show many at once (Orbit's ring). */
  gallery?: (string | null | undefined)[];
  /** A line under the heading while the store has no banner yet, in the words of what it sells. */
  text?: string;
  /** Shop the look: the banner picture's tagged pieces, on sale. */
  looks?: LookPin[];
}

function Ctas({ slide, primary, secondary, className }: { slide: HeroSlide; primary: string; secondary: string; className?: string }) {
  const main = safeHref(slide.cta_href);
  const other = safeHref(slide.secondary_href);
  if (!main && !other) return null;
  return (
    <div className={cx("flex flex-wrap gap-3", className)}>
      {main && <Link href={main} className={primary}>{slide.cta_label || "Shop now"}</Link>}
      {other && <Link href={other} className={secondary}>{slide.secondary_label || "Explore"}</Link>}
    </div>
  );
}

/** A slowly turning round sticker with words around its edge (Bazaar). */
function SpinBadge({ text, className }: { text: string; className?: string }) {
  const words = `${text} ✦ `.repeat(Math.max(1, Math.ceil(30 / (text.length + 3)))).slice(0, 34);
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={cx("animate-spin-slow", className)}>
      <defs>
        <path id="spin-badge-path" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
      </defs>
      <circle cx="50" cy="50" r="49" className="fill-brand stroke-ink" strokeWidth="2" />
      <text className="fill-on-brand" style={{ fontSize: 9.5, letterSpacing: 1.6, fontWeight: 700, textTransform: "uppercase" }}>
        <textPath href="#spin-badge-path">{words}</textPath>
      </text>
      <path d="M50 38l3.5 8.5L62 50l-8.5 3.5L50 62l-3.5-8.5L38 50l8.5-3.5z" className="fill-on-brand" />
    </svg>
  );
}

/** A mandala of petals and rings, in the current text colour (Heritage's arched banner). */
function Mandala({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden fill="none" stroke="currentColor" strokeWidth="0.45" className={className}>
      <circle cx="100" cy="100" r="98" />
      <circle cx="100" cy="100" r="92" strokeDasharray="0.6 2.4" />
      <circle cx="100" cy="100" r="64" />
      <circle cx="100" cy="100" r="40" strokeDasharray="1 2" />
      {Array.from({ length: 24 }, (_, i) => (
        <path key={`p${i}`} d="M100 12C107 26 107 40 100 54C93 40 93 26 100 12Z" transform={`rotate(${i * 15} 100 100)`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <path key={`l${i}`} d="M100 58C104 66 104 74 100 80C96 74 96 66 100 58Z" transform={`rotate(${i * 30 + 15} 100 100)`} />
      ))}
      {Array.from({ length: 48 }, (_, i) => (
        <circle key={`d${i}`} cx="100" cy="5" r="0.9" transform={`rotate(${i * 7.5} 100 100)`} />
      ))}
    </svg>
  );
}

export default function Hero({ variant, slide, storeName, tagline, extras = [], gallery = [], text = "New pieces every season, made to be worn for many more.", looks = [] }: HeroProps) {
  const image = slide?.image_url || null;
  const video = slide?.video_url || null;
  const heading = slide?.heading || tagline || storeName;
  // The tagged pieces go on the banner's own picture, wherever a style shows it (not on stand-ins).
  const pins = (src: string | null | undefined) => (src && src === image && looks.length ? looks : undefined);

  switch (variant) {
    case "full":
      if (!slide || !image) {
        return (
          <section className="container-page grid gap-8 py-20 md:grid-cols-[2fr_1fr] md:items-end md:py-32">
            <h1 className="font-serif text-5xl leading-[1.02] md:text-7xl">{heading}</h1>
            <div>
              <p className="text-sm leading-relaxed text-taupe">{text}</p>
              <Link href="/shop?sort=newest" className="mt-5 inline-flex items-center gap-2 border-b border-ink pb-0.5 text-sm font-medium">Shop new arrivals <ArrowRight size={14} /></Link>
            </div>
          </section>
        );
      }
      return (
        <section className="relative">
          <div className="relative h-[72svh] min-h-[26rem] overflow-hidden bg-bone md:h-[86svh]">
            <HeroMedia image={image} looks={pins(image)} video={video} alt={slide.image_alt || ""} priority sizes="100vw" parallax={0.12} className="hero-settle object-cover" />
          </div>
          <div className="container-page relative -mt-24 md:absolute md:inset-x-0 md:bottom-10 md:mt-0">
            <div data-look-avoid="box" className="max-w-md bg-ivory p-6 md:p-9">
              {slide.eyebrow && <p className="text-[11px] tracking-[0.18em] text-taupe uppercase">{slide.eyebrow}</p>}
              <h1 className="mt-3 font-serif text-4xl leading-[1.05] md:text-5xl">{slide.heading}</h1>
              {slide.subheading && <p className="mt-3 text-sm leading-relaxed text-taupe">{slide.subheading}</p>}
              <Ctas
                slide={slide}
                className="mt-6 gap-x-6"
                primary="inline-flex items-center gap-2 border-b border-ink pb-0.5 text-sm font-medium"
                secondary="inline-flex items-center pb-0.5 text-sm text-taupe underline-offset-4 hover:underline"
              />
            </div>
          </div>
        </section>
      );

    case "type": {
      const pictures = [image, ...extras].filter((x): x is string => !!x).slice(0, 2);
      return (
        <section className="relative overflow-hidden border-b-2 border-ink bg-sand">
          <div className="container-page grid items-center gap-12 py-12 md:grid-cols-[1.15fr_1fr] md:py-20">
            <div className="relative z-10">
              <p className="inline-block rounded-btn bg-ink px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-ivory uppercase">{slide?.eyebrow || "New drop"}</p>
              <h1 className="mt-5 font-serif text-[clamp(2.6rem,7.5vw,6.25rem)] leading-[0.95]">{heading}</h1>
              {slide?.subheading && <p className="mt-5 max-w-md text-base leading-relaxed text-taupe">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8" primary={buttonClass("primary", "lg", "font-bold")} secondary={buttonClass("secondary", "lg", "font-bold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8 font-bold")}>Shop new arrivals</Link>
              )}
            </div>
            <div className="relative mx-auto aspect-square w-full max-w-md">
              {pictures[0] ? (
                <div className="absolute inset-[4%_16%_12%_6%] -rotate-3 overflow-hidden rounded-card border-2 border-ink bg-bone shadow-[8px_8px_0_var(--color-ink)]">
                  <CatalogImage src={pictures[0]} alt={slide?.image_alt || ""} fill priority fetchPriority="high" sizes="(min-width: 768px) 30vw, 70vw" className="object-cover" />
                  {pins(pictures[0]) && <LookDots pins={looks} />}
                </div>
              ) : (
                <div aria-hidden className="absolute inset-[8%] grid place-items-center rounded-full border-2 border-ink bg-brand font-serif text-[clamp(2rem,6vw,4rem)] text-on-brand">
                  {storeName.slice(0, 1)}
                </div>
              )}
              {pictures[1] && (
                <div className="absolute right-0 bottom-0 aspect-[3/4] w-[42%] rotate-[5deg] overflow-hidden rounded-card border-2 border-ink bg-bone shadow-[6px_6px_0_var(--color-ink)]">
                  <CatalogImage src={pictures[1]} alt="" fill sizes="(min-width: 768px) 14vw, 36vw" className="object-cover" />
                </div>
              )}
              <SpinBadge text={slide?.eyebrow || storeName} className="absolute -top-3 -left-3 size-24 md:size-28" />
            </div>
          </div>
        </section>
      );
    }

    case "framed":
      return (
        <section className="relative overflow-x-clip">
          <div aria-hidden className="pointer-events-none absolute -top-16 left-[8%] size-72 animate-float rounded-full bg-brand/20 blur-3xl md:size-96" />
          <div aria-hidden className="pointer-events-none absolute right-[6%] -bottom-10 size-72 animate-float rounded-full bg-accent/20 blur-3xl [animation-delay:-3.5s] md:size-96" />
          <div className="container-page relative pt-4 md:pt-6">
          <div className="relative overflow-hidden rounded-[calc(var(--radius-card)*1.5)] bg-bone shadow-[0_30px_80px_-40px_color-mix(in_oklab,var(--color-brand)_45%,transparent)]">
            {image && slide ? (
              <>
                <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/10] md:aspect-auto md:h-[min(78svh,44rem)]">
                  <HeroMedia image={image} looks={pins(image)} video={video} alt={slide.image_alt || ""} priority sizes="(min-width: 1408px) 84rem, 100vw" parallax={0.08} className="hero-settle object-cover" />
                </div>
                <div className="absolute inset-x-3 bottom-3 md:inset-x-auto md:bottom-10 md:left-10 md:max-w-md">
                  <div className="rounded-card bg-paper/90 p-6 shadow-lg backdrop-blur md:p-8">
                    {slide.eyebrow && <p className="text-sm text-accent italic">{slide.eyebrow}</p>}
                    <h1 className="mt-2 font-serif text-4xl leading-tight md:text-5xl">{slide.heading}</h1>
                    {slide.subheading && <p className="mt-3 text-sm leading-relaxed text-taupe">{slide.subheading}</p>}
                    <Ctas slide={slide} className="mt-6" primary={buttonClass("primary", "md")} secondary={buttonClass("secondary", "md")} />
                  </div>
                </div>
              </>
            ) : (
              <div className="px-6 py-24 text-center md:py-32">
                <p className="text-sm text-accent italic">Welcome to {storeName}</p>
                <h1 className="mx-auto mt-4 max-w-3xl font-serif text-5xl leading-tight md:text-6xl">{heading}</h1>
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8")}>Shop new arrivals</Link>
              </div>
            )}
          </div>
          </div>
        </section>
      );

    case "arch":
      return (
        <section className="relative overflow-hidden bg-bone">
          <div aria-hidden className="jaali pointer-events-none absolute inset-0 text-accent opacity-[0.06]" />
          <div className={cx("container-page relative grid items-center gap-10 py-14 md:py-20", image && "md:grid-cols-2")}>
            <div className="order-2 text-center md:order-1">
              <p className="label-caps text-accent">{slide?.eyebrow || storeName}</p>
              <span aria-hidden className="ornament mt-4 text-accent" />
              <h1 className="mx-auto mt-4 max-w-2xl font-serif text-4xl leading-tight md:text-6xl">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-5 max-w-md leading-relaxed text-taupe">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center" primary={buttonClass("primary", "lg")} secondary={buttonClass("secondary", "lg")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8")}>Shop new arrivals</Link>
              )}
            </div>
            {image && (
              <div className="order-1 md:order-2">
                <div className="relative mx-auto aspect-[3/4] w-full max-w-sm">
                  <Mandala className="animate-spin-slower absolute top-[40%] left-1/2 w-[165%] max-w-[44rem] -translate-x-1/2 -translate-y-1/2 text-accent opacity-35" />
                  <div aria-hidden className="absolute -inset-3 rounded-t-full border border-accent" />
                  <div aria-hidden className="absolute -inset-6 rounded-t-full border border-accent/40" />
                  <div className="relative size-full overflow-hidden rounded-t-full bg-sand shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)]">
                    <HeroMedia image={image} looks={pins(image)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 768px) 24rem, 90vw" className="hero-settle object-cover" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      );

    case "cinema":
      if (!slide || !image) {
        return (
          <section className="container-page py-28 md:py-40">
            <p className="text-[11px] tracking-[0.4em] text-taupe uppercase">{storeName}</p>
            <h1 className="mt-5 max-w-5xl font-serif text-[clamp(2.75rem,8vw,7.5rem)] leading-[0.92]">{heading}</h1>
            <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-10")}>Shop new arrivals</Link>
          </section>
        );
      }
      return (
        <section data-hero="cinema" data-zoom className="relative h-[100svh] min-h-[32rem] overflow-hidden bg-black text-white">
          <div className="zoom-stage absolute inset-0">
            <HeroMedia image={image} looks={pins(image)} video={video} alt={slide.image_alt || ""} priority sizes="100vw" parallax={0.15} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/45" />
            <div data-look-avoid className="zoom-copy container-page absolute inset-x-0 bottom-0 pb-14 md:pb-20">
              {slide.eyebrow && <p className="text-[11px] tracking-[0.4em] uppercase opacity-80">{slide.eyebrow}</p>}
              <h1 data-rise="load" className="mt-4 max-w-5xl font-serif text-[clamp(2.6rem,8vw,7.5rem)] leading-[0.92]"><Rise text={slide.heading} /></h1>
              {slide.subheading && <p className="mt-5 max-w-lg text-sm leading-relaxed opacity-85">{slide.subheading}</p>}
              <Ctas
                slide={slide}
                className="mt-8"
                primary="inline-flex h-12 items-center rounded-btn bg-white px-7 text-[12px] tracking-[0.2em] text-black uppercase transition-colors hover:bg-white/85"
                secondary="inline-flex h-12 items-center rounded-btn border border-white/70 px-7 text-[12px] tracking-[0.2em] text-white uppercase transition-colors hover:bg-white hover:text-black"
              />
            </div>
            <span aria-hidden className="absolute right-6 bottom-8 hidden text-[10px] tracking-[0.4em] uppercase opacity-70 [writing-mode:vertical-rl] md:block">Scroll</span>
          </div>
        </section>
      );

    case "film":
      if (!slide || !image) {
        return (
          <section className="relative grid min-h-[80svh] place-items-center overflow-hidden bg-bone px-6 py-28 text-center">
            <div>
              <p className="text-[11px] tracking-[0.35em] text-taupe uppercase">{storeName}</p>
              <h1 className="mx-auto mt-6 max-w-5xl font-serif text-[clamp(2.75rem,8vw,7.5rem)] leading-[0.98]">{heading}</h1>
              <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-10")}>Shop new arrivals</Link>
            </div>
          </section>
        );
      }
      return (
        <section data-hero="film" data-zoom className="relative h-[100svh] min-h-[34rem] overflow-hidden bg-neutral-900 text-white">
          <div className="zoom-stage absolute inset-0">
            <HeroMedia image={image} looks={pins(image)} video={video} alt={slide.image_alt || ""} priority sizes="100vw" parallax={0.18} />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-black/50" />
            <div data-look-avoid className="zoom-copy absolute inset-0 grid place-items-center px-6 text-center">
              <div>
                {slide.eyebrow && <p className="animate-fade-in text-[11px] tracking-[0.35em] uppercase opacity-90">{slide.eyebrow}</p>}
                <h1 data-rise="load" className="mt-5 animate-fade-in font-serif text-[clamp(3rem,9vw,8.5rem)] leading-[0.95] [animation-delay:150ms]"><Rise text={slide.heading} /></h1>
                {slide.subheading && <p className="mx-auto mt-6 max-w-md animate-fade-in text-sm leading-relaxed opacity-90 [animation-delay:300ms]">{slide.subheading}</p>}
                <Ctas
                  slide={slide}
                  className="mt-9 animate-fade-in justify-center [animation-delay:450ms]"
                  primary="inline-flex h-12 items-center rounded-btn bg-white/90 px-7 text-[12px] tracking-[0.2em] text-black uppercase backdrop-blur transition-colors hover:bg-white"
                  secondary="inline-flex h-12 items-center rounded-btn border border-white/70 px-7 text-[12px] tracking-[0.2em] text-white uppercase transition-colors hover:bg-white hover:text-black"
                />
              </div>
            </div>
            <span aria-hidden className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 text-[10px] tracking-[0.4em] uppercase opacity-80">
              Scroll
              <span className="h-10 w-px bg-white/70" />
            </span>
          </div>
        </section>
      );

    case "glow": {
      const picture = image ?? extras.find((x): x is string => !!x) ?? null;
      const glow = "shadow-[0_0_36px_-6px_var(--color-brand)]";
      return (
        <section data-hero="glow" data-zoom className="relative overflow-hidden bg-ivory">
          <div className="zoom-stage relative">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ background: "radial-gradient(60% 50% at 50% 50%, color-mix(in oklab, var(--color-brand) 55%, transparent), transparent 72%)" }}
            />
            <p aria-hidden data-drift="0.25" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-serif text-[clamp(4.5rem,19vw,17rem)] leading-none whitespace-nowrap text-ink/10">
              {heading}
            </p>
            {/* The heading, the glowing picture and the buttons: stacked on phones, side by side on wide screens. */}
            <div className="container-page relative grid min-h-[100svh] content-center items-center gap-8 pt-28 pb-14 text-center lg:grid-cols-[1fr_auto_1fr] lg:gap-12 lg:text-left">
              {/* Stacked, the words keep room for two lines of the heading, so the picture under them
                  stays put when the store's font arrives and the heading wraps onto another line. */}
              <div className="zoom-copy flex min-h-[calc(3.25rem+1.9*clamp(2.4rem,5vw,5.5rem))] flex-col items-center justify-end lg:block lg:min-h-0">
                <p className="inline-block rounded-btn border border-line px-3 py-1 text-[11px] tracking-[0.2em] uppercase">{slide?.eyebrow || "New drop"}</p>
                <h1 data-rise="load" className="mt-5 font-serif text-[clamp(2.4rem,5vw,5.5rem)] leading-[0.95]"><Rise text={heading} /></h1>
              </div>
              {picture ? (
                <div className="zoom-media relative mx-auto aspect-[3/4] w-[min(52vw,15rem)] animate-float overflow-hidden rounded-card shadow-[0_34px_120px_-24px_var(--color-brand)] lg:w-[min(26vw,22rem)]">
                  {/* The banner's film plays in the card, where the card shows the banner's own picture. */}
                  <HeroMedia image={picture} looks={pins(picture)} video={picture === image ? video : null} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 22rem, 52vw" className="object-cover" />
                </div>
              ) : (
                <div aria-hidden className="mx-auto size-40 animate-float rounded-full bg-brand/40 blur-2xl lg:size-72" />
              )}
              <div className="zoom-copy lg:max-w-xs lg:justify-self-end">
                {slide?.subheading && <p className="mx-auto max-w-md text-sm leading-relaxed text-taupe lg:mx-0">{slide.subheading}</p>}
                {slide ? (
                  <Ctas
                    slide={slide}
                    className="mt-6 justify-center lg:justify-start"
                    primary={buttonClass("primary", "lg", `font-bold ${glow}`)}
                    secondary={buttonClass("secondary", "lg", "font-bold")}
                  />
                ) : (
                  <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", `mt-6 font-bold ${glow}`)}>Shop new arrivals</Link>
                )}
              </div>
            </div>
          </div>
        </section>
      );
    }

    case "drop": {
      const picture = image ?? extras.find((x): x is string => !!x) ?? null;
      const mono = "font-mono uppercase tracking-[0.08em]";
      return (
        <section className="border-b border-ink">
          <div className="container-page grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:divide-x lg:divide-ink">
            <div className="flex flex-col justify-between gap-10 py-10 lg:py-14 lg:pr-12">
              <p className={cx("flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px]", mono)}>
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden className="size-2 animate-pulse rounded-full bg-accent" />
                  {slide?.eyebrow || "New drop"}
                </span>
                <span className="text-taupe">{storeName} / {new Date().getFullYear()}</span>
              </p>
              <h1 data-rise="load" className="font-serif text-[clamp(3.4rem,10.5vw,9rem)] leading-[0.88] break-words uppercase"><Rise text={heading} /></h1>
              <div className="grid gap-6 border-t border-ink pt-6 xl:grid-cols-[1fr_auto] xl:items-end">
                {slide?.subheading ? <p className="max-w-md font-mono text-[13px] leading-relaxed">{slide.subheading}</p> : <span />}
                {slide ? (
                  <Ctas slide={slide} primary={buttonClass("primary", "lg", mono)} secondary={buttonClass("secondary", "lg", mono)} />
                ) : (
                  <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", mono)}>Shop the drop</Link>
                )}
              </div>
            </div>
            <div className="pt-4 pb-10 lg:py-10 lg:pl-12">
              <div className="crop-marks relative mx-auto max-w-md lg:max-w-none">
                <div className="relative aspect-[4/5] overflow-hidden bg-bone">
                  {picture && <HeroMedia image={picture} looks={pins(picture)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />}
                  <span className={cx("absolute top-3 left-3 bg-ink px-2 py-1 text-[10px] text-ivory", mono)}>Img_001</span>
                  <span aria-hidden className={cx("drop-stamp absolute right-4 bottom-4 text-[11px]", mono)}>In stock</span>
                </div>
              </div>
              <p className={cx("mt-4 flex justify-between gap-4 text-[10px] text-taupe", mono)}>
                <span className="truncate">{slide?.image_alt || storeName}</span>
                <span aria-hidden className="shrink-0">↓ Scroll</span>
              </p>
            </div>
          </div>
        </section>
      );
    }

    case "desktop": {
      const pictures = [image, ...extras].filter((x): x is string => !!x).slice(0, 2);
      const file = (slide?.image_alt || heading).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").split("-").slice(0, 3).join("-") || "new";
      return (
        <section className="desktop-sky relative overflow-hidden">
          <span aria-hidden className="bubble top-[2%] right-[4%] size-12 md:size-16 lg:top-[12%] lg:right-auto lg:left-[6%] lg:size-24" />
          <span aria-hidden className="bubble right-[8%] bottom-[14%] size-10 [animation-delay:-2s] md:size-16" />
          <span aria-hidden className="bubble top-[55%] left-[44%] hidden size-8 [animation-delay:-4s] md:block" />
          <div className="container-page relative grid items-center gap-12 py-12 md:py-20 lg:grid-cols-[1.1fr_1fr]">
            <div className="relative z-10 text-center lg:text-left">
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/75 px-3 py-1 font-pixel text-[11px] uppercase backdrop-blur">
                <span aria-hidden className="text-accent">✦</span> {slide?.eyebrow || "New drop"}
              </p>
              <h1 className="chrome-text mt-5 font-serif text-[clamp(2.9rem,7.5vw,6.25rem)] leading-[0.98]">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-taupe lg:mx-0">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center lg:justify-start" primary={buttonClass("primary", "lg", "glossy font-bold")} secondary={buttonClass("secondary", "lg", "glossy font-bold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "glossy mt-8 font-bold")}>Shop new arrivals</Link>
              )}
            </div>
            <div className="relative mx-auto w-full max-w-[22rem] pb-10 sm:max-w-sm lg:max-w-md">
              <div className="win-window relative z-10 -rotate-2">
                <p className="win-titlebar">
                  <span aria-hidden className="flex gap-1"><i className="win-dot bg-brand" /><i className="win-dot bg-accent" /><i className="win-dot bg-sand" /></span>
                  <span className="truncate">{file}.jpg</span>
                </p>
                <div className="relative aspect-[4/5] overflow-hidden bg-bone">
                  {pictures[0] && <HeroMedia image={pictures[0]} looks={pins(pictures[0])} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 28rem, 85vw" className="object-cover" />}
                </div>
              </div>
              {pictures[1] && (
                <div aria-hidden className="win-window absolute -right-3 bottom-0 z-20 w-[46%] rotate-[5deg] sm:-right-10">
                  <p className="win-titlebar"><span className="flex gap-1"><i className="win-dot bg-brand" /><i className="win-dot bg-accent" /></span><span className="truncate">fit-check.jpg</span></p>
                  <div className="relative aspect-square overflow-hidden bg-bone">
                    <CatalogImage src={pictures[1]} alt="" fill sizes="(min-width: 1024px) 13rem, 40vw" className="object-cover" />
                  </div>
                </div>
              )}
              <span aria-hidden className="sparkle absolute -top-7 -left-5 z-30 text-5xl text-accent">✦</span>
              <span aria-hidden className="sparkle absolute top-1/3 -right-4 z-30 text-3xl text-brand [animation-delay:-1.5s] sm:-right-8">✧</span>
            </div>
          </div>
        </section>
      );
    }

    case "collage": {
      const pictures = [image, ...extras].filter((x): x is string => !!x).slice(0, 3);
      return (
        <section className="paper-bg relative overflow-hidden">
          <div className="container-page grid items-center gap-14 py-12 md:py-20 lg:grid-cols-[1fr_1.05fr]">
            <div className="relative z-10">
              <p className="inline-flex -rotate-2 items-center gap-2 font-hand text-2xl text-accent">
                {slide?.eyebrow || "new in!"}
                <svg aria-hidden viewBox="0 0 60 24" className="h-5 w-12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 14c12-9 28-11 50-4M44 4l9 6-8 8" /></svg>
              </p>
              <h1 className="ransom mt-4 font-serif text-[clamp(2.4rem,6vw,5rem)] leading-[1.18]">
                <RansomWords text={heading} />
              </h1>
              {slide?.subheading && <p className="mt-6 max-w-md font-mono text-[13px] leading-relaxed text-taupe">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8" primary={buttonClass("primary", "lg", "font-bold")} secondary={buttonClass("secondary", "lg", "font-bold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8 font-bold")}>Shop new arrivals</Link>
              )}
            </div>
            <div className="relative mx-auto aspect-[5/6] w-full max-w-lg">
              {pictures[0] && (
                <figure className="polaroid absolute top-0 left-0 z-10 w-[62%] -rotate-3">
                  <span className="relative block aspect-[4/5] overflow-hidden bg-bone">
                    <HeroMedia image={pictures[0]} looks={pins(pictures[0])} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 20rem, 60vw" className="object-cover" />
                  </span>
                  <figcaption className="mt-2 font-hand text-xl leading-none">fit check ✓</figcaption>
                </figure>
              )}
              {pictures[1] && (
                <figure aria-hidden className="polaroid absolute right-0 bottom-0 z-20 w-[50%] rotate-[5deg]">
                  <span className="relative block aspect-square overflow-hidden bg-bone">
                    <CatalogImage src={pictures[1]} alt="" fill sizes="(min-width: 1024px) 16rem, 48vw" className="object-cover" />
                  </span>
                  <span className="mt-2 block font-hand text-xl leading-none">{tagline || storeName}</span>
                </figure>
              )}
              {pictures[2] && (
                <span aria-hidden className="stamp-edge absolute top-[6%] right-[4%] z-0 block w-[30%] rotate-[8deg]">
                  <span className="relative block aspect-[4/5] overflow-hidden bg-bone">
                    <CatalogImage src={pictures[2]} alt="" fill sizes="10rem" className="object-cover" />
                  </span>
                </span>
              )}
              <span aria-hidden className="absolute bottom-[8%] left-[3%] z-30 -rotate-6 font-hand text-3xl text-accent">wear it loud ♡</span>
            </div>
          </div>
        </section>
      );
    }

    case "orbit": {
      // The banner's own picture first, then the store's pieces, each once.
      const ring = [image, ...gallery, ...extras].filter((x, i, all): x is string => !!x && all.indexOf(x) === i).slice(0, 8);
      return (
        <section className="orbit-hero relative overflow-hidden">
          <span aria-hidden className="orbit-glow" />
          <div className="container-page relative text-center">
            <div className="relative z-10 mx-auto max-w-4xl pt-12 md:pt-16">
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/70 px-3.5 py-1 text-[12px] font-semibold tracking-wide backdrop-blur">
                <span aria-hidden className="orbit-dot" /> {slide?.eyebrow || "New season"}
              </p>
              <h1 className="extrude-text mt-5 font-serif text-[clamp(2.2rem,6vw,5.25rem)] leading-[1.04]">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-taupe">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center" primary={buttonClass("primary", "lg", "font-semibold")} secondary={buttonClass("secondary", "lg", "font-semibold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8 font-semibold")}>Shop new arrivals</Link>
              )}
            </div>
            {ring.length >= 4 ? (
              <OrbitRing pictures={ring} />
            ) : (
              ring[0] && (
                <div className="relative mx-auto mt-10 mb-12 aspect-[4/5] w-full max-w-xs overflow-hidden rounded-card shadow-2xl">
                  <HeroMedia image={ring[0]} looks={pins(ring[0])} video={video} alt={slide?.image_alt || ""} priority sizes="20rem" className="object-cover" />
                </div>
              )
            )}
          </div>
        </section>
      );
    }

    case "inflated": {
      const picture = image ?? extras.find((x): x is string => !!x) ?? null;
      return (
        <section className="puff-hero relative overflow-hidden">
          <span aria-hidden className="puff-shape puff-ball top-[86%] left-[4%] size-12 lg:top-[6%] lg:left-[38%] lg:size-20" />
          <span aria-hidden className="puff-shape puff-ring top-[49%] right-[3%] size-14 [animation-delay:-2s] lg:top-[6%] lg:right-[4%] lg:size-24" />
          <span aria-hidden className="puff-shape puff-pill bottom-[8%] left-[38%] hidden h-10 w-24 [animation-delay:-4s] md:block" />
          <span aria-hidden className="puff-shape puff-star right-[42%] bottom-[16%] hidden size-12 [animation-delay:-1s] lg:block" />
          <div className="container-page relative grid items-center gap-10 py-12 md:py-20 lg:grid-cols-[1.05fr_1fr]">
            <div className="relative z-10 text-center lg:text-left">
              <p className="clay-chip inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-bold">
                <span aria-hidden className="text-accent">✿</span> {slide?.eyebrow || "New in"}
              </p>
              <h1 className="puffy-text mt-6 font-serif text-[clamp(2.7rem,7vw,6rem)] leading-[1.02]">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-taupe lg:mx-0">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center lg:justify-start" primary={buttonClass("primary", "lg", "puff-btn font-bold")} secondary={buttonClass("secondary", "lg", "puff-btn font-bold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "puff-btn mt-8 font-bold")}>Shop new arrivals</Link>
              )}
            </div>
            {picture && (
              <div className="relative mx-auto w-full max-w-[22rem] sm:max-w-md">
                <div className="blob blob-shadow relative aspect-square overflow-hidden">
                  <HeroMedia image={picture} looks={pins(picture)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 28rem, 85vw" className="object-cover" />
                </div>
                <span aria-hidden className="clay-chip absolute -bottom-3 left-1/2 -translate-x-1/2 -rotate-3 rounded-full px-5 py-2 font-serif text-lg whitespace-nowrap">
                  {storeName} <span className="text-accent">♥</span>
                </span>
              </div>
            )}
          </div>
        </section>
      );
    }

    case "podium": {
      const picture = image ?? extras.find((x): x is string => !!x) ?? null;
      return (
        <section className="podium-hero relative overflow-hidden">
          <span aria-hidden className="grid-floor" />
          <div className="container-page relative grid items-center gap-12 pt-12 pb-16 md:pt-16 lg:grid-cols-2 lg:pb-24">
            <div className="relative z-10 text-center lg:text-left">
              <p className="holo-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[12px] font-semibold tracking-wide">
                <span aria-hidden>◆</span> {slide?.eyebrow || "New season"}
              </p>
              <h1 className="holo-text mt-5 font-serif text-[clamp(2.5rem,6.2vw,5.5rem)] leading-[1.04]">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-taupe lg:mx-0">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center lg:justify-start" primary={buttonClass("primary", "lg", "font-semibold")} secondary={buttonClass("secondary", "lg", "frost-btn font-semibold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8 font-semibold")}>Shop new arrivals</Link>
              )}
            </div>
            {picture && (
              <div className="podium-stage relative mx-auto w-full max-w-[19rem] sm:max-w-sm">
                <span aria-hidden className="podium-beam" />
                <div className="podium-float relative aspect-[4/5] overflow-hidden rounded-card">
                  <HeroMedia image={picture} looks={pins(picture)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 24rem, 80vw" className="object-cover" />
                </div>
                <span aria-hidden className="podium">
                  <span className="podium-top" />
                  <span className="podium-body" />
                </span>
              </div>
            )}
          </div>
        </section>
      );
    }

    case "arcade": {
      const picture = image ?? extras.find((x): x is string => !!x) ?? null;
      return (
        <section className="arcade-hero relative overflow-hidden">
          <span aria-hidden className="arcade-sun" />
          <span aria-hidden className="grid-floor arcade-floor" />
          <div className="container-page relative grid items-center gap-10 pt-12 pb-28 md:pt-16 lg:grid-cols-[1.1fr_1fr] lg:pb-32">
            <div className="relative z-10 text-center lg:text-left">
              <p className="font-pixel text-[12px] text-accent uppercase">
                <span aria-hidden className="blink">▶</span> {slide?.eyebrow || "Player one ready"}
              </p>
              <h1 className="neon-text mt-5 font-serif text-[clamp(2.3rem,5.8vw,4.9rem)] leading-[1.08]">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-taupe lg:mx-0">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center lg:justify-start" primary={buttonClass("primary", "lg", "arcade-btn font-pixel text-[12px]")} secondary={buttonClass("secondary", "lg", "arcade-btn font-pixel text-[12px]")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "arcade-btn mt-8 font-pixel text-[12px]")}>Press start</Link>
              )}
            </div>
            {picture && (
              <div className="crt relative mx-auto aspect-[4/5] w-full max-w-[19rem] sm:max-w-sm">
                <span className="relative block h-full w-full overflow-hidden rounded-[10px]">
                  <HeroMedia image={picture} looks={pins(picture)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 24rem, 80vw" className="object-cover" />
                  <span aria-hidden className="crt-scan" />
                </span>
              </div>
            )}
          </div>
        </section>
      );
    }

    case "room": {
      const picture = image ?? extras.find((x): x is string => !!x) ?? null;
      return (
        <section className="room-hero relative overflow-hidden">
          <div className="container-page relative grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative z-10 text-center lg:text-left">
              <p className="text-[11px] tracking-[0.3em] text-accent uppercase">{slide?.eyebrow || "Now showing"}</p>
              <h1 className="mt-5 font-serif text-[clamp(2.6rem,6vw,5.25rem)] leading-[1.03]">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-taupe lg:mx-0">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center lg:justify-start" primary={buttonClass("primary", "lg")} secondary={buttonClass("secondary", "lg")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8")}>Enter the gallery</Link>
              )}
              <p aria-hidden className="mt-8 text-[11px] tracking-[0.24em] text-taupe uppercase">{storeName} · Room 01</p>
            </div>
            {picture && (
              <div className="room relative mx-auto w-full max-w-xl">
                <span aria-hidden className="room-ceiling" />
                <span aria-hidden className="room-wall room-left" />
                <span aria-hidden className="room-wall room-right" />
                <span aria-hidden className="room-floor" />
                <div className="room-back">
                  <span aria-hidden className="room-spot" />
                  <div className="room-frame relative aspect-[4/5]">
                    <span className="relative block h-full w-full overflow-hidden">
                      <HeroMedia image={picture} looks={pins(picture)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 18rem, 45vw" className="object-cover" />
                    </span>
                  </div>
                  <span aria-hidden className="room-placard" />
                </div>
              </div>
            )}
          </div>
        </section>
      );
    }

    case "paper": {
      const picture = image ?? extras.find((x): x is string => !!x) ?? null;
      return (
        <section className="paper-hero relative overflow-hidden">
          <svg aria-hidden className="paper-layer paper-layer-1" viewBox="0 0 1440 320" preserveAspectRatio="none"><path d="M0 170C180 110 330 220 520 190S860 80 1040 120 1320 210 1440 150V320H0Z" /></svg>
          <svg aria-hidden className="paper-layer paper-layer-2" viewBox="0 0 1440 320" preserveAspectRatio="none"><path d="M0 210C210 260 380 150 600 180S940 280 1150 220 1360 170 1440 200V320H0Z" /></svg>
          <svg aria-hidden className="paper-layer paper-layer-3" viewBox="0 0 1440 320" preserveAspectRatio="none"><path d="M0 250C240 220 420 290 700 260S1160 210 1440 255V320H0Z" /></svg>
          <div className="container-page relative grid items-center gap-10 pt-12 pb-32 md:pt-16 lg:grid-cols-2 lg:pb-40">
            <div className="relative z-10 text-center lg:text-left">
              <p className="paper-label inline-block -rotate-1 px-3 py-1 text-[13px] font-semibold">{slide?.eyebrow || "New chapter"}</p>
              <h1 className="cutout-text mt-5 font-serif text-[clamp(2.6rem,6.4vw,5.5rem)] leading-[1.03]">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-taupe lg:mx-0">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center lg:justify-start" primary={buttonClass("primary", "lg", "font-semibold")} secondary={buttonClass("secondary", "lg", "font-semibold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8 font-semibold")}>Open the book</Link>
              )}
            </div>
            {picture && (
              <div className="popup-stage relative mx-auto w-full max-w-[19rem] sm:max-w-sm">
                <div className="popup-card relative aspect-[4/5] overflow-hidden">
                  <HeroMedia image={picture} looks={pins(picture)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 24rem, 80vw" className="object-cover" />
                </div>
                <span aria-hidden className="popup-base" />
              </div>
            )}
          </div>
        </section>
      );
    }

    case "isometric": {
      const picture = image ?? extras.find((x): x is string => !!x) ?? null;
      return (
        <section className="iso-hero relative overflow-hidden">
          <span aria-hidden className="iso-grid" />
          <div className="container-page relative grid items-center gap-12 py-12 md:py-20 lg:grid-cols-2">
            <div className="relative z-10 text-center lg:text-left">
              <p className="keycap inline-flex h-8 items-center px-3 text-[12px] font-semibold">{slide?.eyebrow || "New in"}</p>
              <h1 className="mt-5 font-serif text-[clamp(2.6rem,6.2vw,5.5rem)] leading-[1.02]">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-taupe lg:mx-0">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center lg:justify-start" primary={buttonClass("primary", "lg", "font-semibold")} secondary={buttonClass("secondary", "lg", "font-semibold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8 font-semibold")}>Shop new arrivals</Link>
              )}
            </div>
            {picture && (
              <div className="iso-stage relative mx-auto w-full max-w-[20rem] sm:max-w-sm">
                <span aria-hidden className="iso-box iso-mini iso-mini-1" />
                <span aria-hidden className="iso-box iso-mini iso-mini-2" />
                <div className="iso-photo relative mx-auto aspect-[4/5] w-[72%] overflow-hidden rounded-card">
                  <HeroMedia image={picture} looks={pins(picture)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 18rem, 60vw" className="object-cover" />
                </div>
                <span aria-hidden className="iso-box iso-pedestal" />
              </div>
            )}
          </div>
        </section>
      );
    }

    case "deck": {
      const picked = [image, ...gallery, ...extras].filter((x, i, all): x is string => !!x && all.indexOf(x) === i).slice(0, 5);
      const top = Math.floor((picked.length - 1) / 2);
      // The banner's own photo (the first) goes in the middle, on top of the fan.
      const cards = [...picked.slice(1, top + 1), ...picked.slice(0, 1), ...picked.slice(top + 1)];
      return (
        <section className="deck-hero relative overflow-hidden">
          <div className="container-page relative grid items-center gap-12 py-12 md:py-20 lg:grid-cols-2">
            <div className="relative z-10 text-center lg:text-left">
              <p className="deck-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[12px] font-bold"><span aria-hidden>♠</span> {slide?.eyebrow || "New hand"}</p>
              <h1 className="mt-5 font-serif text-[clamp(2.6rem,6.2vw,5.5rem)] leading-[1.02]">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-taupe lg:mx-0">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center lg:justify-start" primary={buttonClass("primary", "lg", "font-bold")} secondary={buttonClass("secondary", "lg", "font-bold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8 font-bold")}>Deal me in</Link>
              )}
            </div>
            {cards.length > 0 && (
              <div className="deck-fan relative mx-auto aspect-[5/4] w-full max-w-md">
                {cards.map((src, i) => {
                  const off = i - top;
                  return (
                    <div key={`${src}-${i}`} className="deck-card" style={{ "--o": off, "--a": Math.abs(off), zIndex: 10 - Math.abs(off) } as CSSProperties}>
                      <span className="relative block h-full w-full overflow-hidden rounded-[14px]">
                        {src === picked[0] ? (
                          <HeroMedia image={src} looks={pins(src)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 15rem, 45vw" className="object-cover" />
                        ) : (
                          <CatalogImage src={src} alt="" fill sizes="(min-width: 1024px) 15rem, 45vw" className="object-cover" />
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      );
    }

    case "liquid": {
      const picture = image ?? extras.find((x): x is string => !!x) ?? null;
      return (
        <section className="liquid-hero relative overflow-hidden">
          <span aria-hidden className="liquid-blob liquid-b1" />
          <span aria-hidden className="liquid-blob liquid-b2" />
          <span aria-hidden className="liquid-blob liquid-b3" />
          <div className="container-page relative grid items-center gap-12 py-12 md:py-20 lg:grid-cols-2">
            <div className="relative z-10 text-center lg:text-left">
              <p className="metal-chip inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[12px] font-semibold">{slide?.eyebrow || "Freshly poured"}</p>
              <h1 className="liquid-text mt-5 font-serif text-[clamp(2.6rem,6.4vw,5.6rem)] leading-[1.04]">{heading}</h1>
              {slide?.subheading && <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-taupe lg:mx-0">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center lg:justify-start" primary={buttonClass("primary", "lg", "font-semibold")} secondary={buttonClass("secondary", "lg", "metal-link font-semibold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "mt-8 font-semibold")}>Shop new arrivals</Link>
              )}
            </div>
            {picture && (
              <div className="relative mx-auto w-full max-w-[20rem] sm:max-w-sm">
                <div className="chrome-ring relative aspect-square rounded-full p-3">
                  <span className="relative block h-full w-full overflow-hidden rounded-full">
                    <HeroMedia image={picture} looks={pins(picture)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 24rem, 80vw" className="object-cover" />
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>
      );
    }

    case "poster": {
      // A festival poster: the headline in big block capitals under a striped sunset and a sky
      // of confetti, the photograph in an arch wearing an "all access" wristband.
      const picture = image ?? extras.find((x): x is string => !!x) ?? null;
      return (
        <section className="fest-poster relative overflow-hidden">
          <span aria-hidden className="fest-confetti" />
          <div className="container-page relative grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[1.15fr_1fr] lg:py-20">
            <div className="relative z-10 text-center lg:text-left">
              <p className="fest-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[12px] font-bold tracking-[0.14em] uppercase">
                <span aria-hidden>★</span> {slide?.eyebrow || "Now playing"} <span aria-hidden>★</span>
              </p>
              <h1 data-rise="load" className="fest-headline mt-6 font-serif text-[clamp(2.6rem,7.5vw,6.25rem)] leading-[0.95] break-words uppercase">
                <Rise text={heading} />
              </h1>
              {slide?.subheading && <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-taupe md:text-lg lg:mx-0">{slide.subheading}</p>}
              {slide ? (
                <Ctas slide={slide} className="mt-8 justify-center lg:justify-start" primary={buttonClass("primary", "lg", "fest-btn font-bold")} secondary={buttonClass("secondary", "lg", "font-bold")} />
              ) : (
                <Link href="/shop?sort=newest" className={buttonClass("primary", "lg", "fest-btn mt-8 font-bold")}>Shop the drop</Link>
              )}
              <p aria-hidden className="mt-9 text-[11px] font-bold tracking-[0.3em] text-taupe uppercase">
                {storeName} · Fest {new Date().getFullYear()}
              </p>
            </div>
            {picture && (
              <div className="relative mx-auto w-full max-w-[21rem] sm:max-w-md">
                <span aria-hidden className="fest-sun" />
                <div className="fest-arch relative aspect-[4/5] overflow-hidden">
                  <HeroMedia image={picture} looks={pins(picture)} video={video} alt={slide?.image_alt || ""} priority sizes="(min-width: 1024px) 28rem, 85vw" className="object-cover" />
                </div>
                <span aria-hidden className="fest-wristband absolute -bottom-4 left-1/2 -translate-x-1/2 -rotate-3 rounded-full px-5 py-2 text-[12px] font-bold tracking-[0.22em] whitespace-nowrap uppercase">
                  All access
                </span>
              </div>
            )}
          </div>
        </section>
      );
    }

    case "campaign": {
      // A fashion house's campaign: two tall photographs side by side on wide screens (the banner's
      // own and the store's next picture), one on phones, with a quiet caption across their foot.
      if (!slide || !image) {
        return (
          <section className="container-page py-24 text-center md:py-36">
            <p className="text-[11px] font-medium tracking-[0.28em] uppercase">{storeName}</p>
            <h1 className="mx-auto mt-6 max-w-4xl font-serif text-5xl leading-[1.02] md:text-7xl">{heading}</h1>
            <Link href="/shop?sort=newest" className="maison-cta mt-10 inline-flex">Shop new arrivals</Link>
          </section>
        );
      }
      const second = extras.find((x): x is string => !!x && x !== image) ?? null;
      return (
        <section className="maison-campaign relative">
          <div className={cx("grid h-[86svh] min-h-[32rem] md:h-[min(92svh,62rem)]", second && "md:grid-cols-2")}>
            <div className="relative overflow-hidden bg-bone">
              <HeroMedia image={image} looks={pins(image)} video={video} alt={slide.image_alt || ""} priority sizes={second ? "(min-width: 768px) 50vw, 100vw" : "100vw"} className="hero-settle object-cover object-[50%_28%]" />
            </div>
            {second && (
              <div className="relative hidden overflow-hidden bg-bone md:block">
                <CatalogImage src={second} alt="" fill sizes="50vw" className="hero-settle object-cover object-[50%_28%]" />
              </div>
            )}
          </div>
          <div aria-hidden className="maison-scrim pointer-events-none absolute inset-0" />
          <div data-look-avoid className="pointer-events-none absolute inset-x-0 bottom-0 pb-10 text-center text-white md:pb-14">
            <div className="container-page">
              {slide.eyebrow && <p className="text-[11px] font-medium tracking-[0.3em] uppercase">{slide.eyebrow}</p>}
              <h1 className="mx-auto mt-4 max-w-4xl font-serif text-[clamp(2.6rem,6vw,5.75rem)] leading-[1]">{slide.heading}</h1>
              {slide.subheading && <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/85">{slide.subheading}</p>}
              <Ctas slide={slide} className="pointer-events-auto mt-7 justify-center gap-x-10" primary="maison-cta" secondary="maison-cta maison-cta-quiet" />
            </div>
          </div>
        </section>
      );
    }

    case "billboard": {
      // Streetwear's billboard: the photo full-bleed and the heading in giant condensed capitals
      // across its foot, with the drop's label lit and square buttons.
      if (!slide || !image) {
        return (
          <section className="concrete-billboard bg-black text-white">
            <div className="container-page py-20 md:py-28">
              <p className="concrete-live"><span aria-hidden className="concrete-dot" />New drop</p>
              <h1 className="concrete-headline mt-5 font-serif text-[clamp(3.4rem,12vw,11rem)] leading-[0.84] uppercase">{heading}</h1>
              <Link href="/shop?sort=newest" className="concrete-btn mt-8">Shop the drop</Link>
            </div>
          </section>
        );
      }
      return (
        <section className="concrete-billboard relative overflow-hidden bg-black text-white">
          <div className="relative h-[88svh] min-h-[34rem]">
            <HeroMedia image={image} looks={pins(image)} video={video} alt={slide.image_alt || ""} priority sizes="100vw" className="hero-settle object-cover object-[50%_25%]" />
            <div aria-hidden className="concrete-shade pointer-events-none absolute inset-0" />
            <div data-look-avoid className="pointer-events-none absolute inset-x-0 bottom-0 pb-7 md:pb-10">
              <div className="container-page">
                <p className="concrete-live"><span aria-hidden className="concrete-dot" />{slide.eyebrow || "New drop"}</p>
                <h1 className="concrete-headline mt-4 font-serif text-[clamp(3.2rem,11vw,10.5rem)] leading-[0.84] uppercase">{slide.heading}</h1>
                <div className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
                  {slide.subheading && <p className="max-w-sm text-sm leading-relaxed text-white/80">{slide.subheading}</p>}
                  <Ctas slide={slide} className="pointer-events-auto gap-2" primary="concrete-btn" secondary="concrete-btn concrete-btn-line" />
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    default:
      if (!slide) {
        return (
          <section className="container-page py-24 text-center md:py-36">
            <p className="label-caps text-accent">New season</p>
            <h1 className="mx-auto mt-6 max-w-4xl font-serif text-5xl leading-[1.05] md:text-7xl">{tagline || storeName}</h1>
            <div className="mt-10 flex justify-center gap-3">
              <Link href="/shop?sort=newest" className={buttonClass("primary", "lg")}>Shop new arrivals</Link>
            </div>
          </section>
        );
      }
      return (
        <section className="relative">
          <div className="grid md:grid-cols-2">
            <div className="relative order-1 aspect-[4/5] overflow-hidden bg-bone md:order-2 md:aspect-auto md:min-h-[min(88vh,56rem)]">
              <HeroMedia image={slide.image_url} looks={pins(slide.image_url)} video={video} alt={slide.image_alt || ""} priority sizes="(min-width: 768px) 50vw, 100vw" className="hero-settle object-cover" />
              <span aria-hidden className="absolute top-8 left-6 hidden text-[10px] tracking-[0.42em] text-white/90 uppercase [writing-mode:vertical-rl] md:block">
                {storeName}{slide.eyebrow ? ` — ${slide.eyebrow}` : ""}
              </span>
            </div>
            <div className="order-2 flex items-center bg-bone md:order-1">
              <div className="w-full px-6 py-14 md:px-12 lg:px-20 xl:px-28">
                {slide.eyebrow && (
                  <p className="label-caps flex animate-fade-in items-center gap-4 text-accent">
                    <span aria-hidden className="h-px w-10 bg-current" />
                    {slide.eyebrow}
                  </p>
                )}
                <h1 className="mt-6 animate-fade-in font-serif text-5xl leading-[0.98] [animation-delay:80ms] md:text-6xl xl:text-[6rem]">{slide.heading}</h1>
                {slide.subheading && <p className="mt-7 max-w-md animate-fade-in leading-relaxed text-taupe [animation-delay:160ms]">{slide.subheading}</p>}
                <Ctas slide={slide} className="mt-10 animate-fade-in [animation-delay:240ms]" primary={buttonClass("primary", "lg")} secondary={buttonClass("secondary", "lg")} />
              </div>
            </div>
          </div>
        </section>
      );
  }
}
