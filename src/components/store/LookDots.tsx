"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { clearOfText, objectPosition, placeOnCover, tagPlace, type LookPin } from "@/lib/looks";
import CatalogImage from "../ui/CatalogImage";
import { buttonClass, cx } from "../ui/controls";
import Price from "./Price";
import { useQuickAdd } from "./QuickAdd";

/** Closes a popover, if it is open. */
function hide(el: HTMLElement) {
  if (el.matches(":popover-open")) el.hidePopover();
}

/** The picture a layer lies over: the nearest picture before it in its frame. */
function pictureBefore(el: Element): HTMLImageElement | null {
  for (let n = el.previousElementSibling; n; n = n.previousElementSibling) if (n instanceof HTMLImageElement) return n;
  return el.parentElement?.querySelector("img") ?? null;
}

/**
 * The parts of the banner that lie over the picture, which a design marks: data-look-avoid on a
 * caption of words straight on the picture, data-look-avoid="box" on a card that covers it.
 */
function captions(layer: Element) {
  return [...(layer.closest("section")?.querySelectorAll<HTMLElement>("[data-look-avoid]") ?? [])];
}

/**
 * What lies over the picture, as boxes from the layer's corner: each line of a caption's text and
 * each of its buttons, or a card's whole box. Measured from the layer's frame, which stays put
 * while the layer itself settles or drifts.
 */
function wordsOver(layer: HTMLElement) {
  const origin = (layer.parentElement ?? layer).getBoundingClientRect();
  const boxes: { left: number; top: number; right: number; bottom: number }[] = [];
  const add = (r: DOMRect) => {
    if (r.width && r.height) boxes.push({ left: r.left - origin.left, top: r.top - origin.top, right: r.right - origin.left, bottom: r.bottom - origin.top });
  };
  for (const caption of captions(layer)) {
    if (caption.dataset.lookAvoid === "box") {
      add(caption.getBoundingClientRect());
      continue;
    }
    for (const el of caption.querySelectorAll("p, h1, h2, a, button")) {
      if (el.matches("a, button")) add(el.getBoundingClientRect());
      else {
        const lines = document.createRange();
        lines.selectNodeContents(el);
        for (const r of lines.getClientRects()) add(r);
      }
    }
  }
  return boxes;
}

/**
 * Shop the look: a layer over a banner's picture with a glowing dot on each tagged piece (Settings
 * › Homepage). The dots go where the pieces sit however the design crops the picture, and the layer
 * moves with the picture (drift, settle) as the page does. Tapping a dot opens a tag beside it, a
 * popover, so the picture's frame never clips it: the piece, its price, and Add to bag.
 */
export default function LookDots({ pins, parallax, settle }: { pins: LookPin[]; parallax?: number; settle?: boolean }) {
  const layer = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<({ left: number; top: number } | null)[]>([]);

  useEffect(() => {
    const el = layer.current;
    const img = el && pictureBefore(el);
    if (!el || !img) return;
    let live = true;
    const place = () => {
      if (!live) return;
      const frame = { w: el.clientWidth, h: el.clientHeight };
      const position = objectPosition(getComputedStyle(img).objectPosition);
      const words = wordsOver(el);
      setSpots(
        pins.map((p) => {
          const at = placeOnCover(p, frame, { w: img.naturalWidth, h: img.naturalHeight }, position);
          return at && clearOfText(at, words, frame);
        }),
      );
    };
    place();
    img.addEventListener("load", place);
    // The caption's lines move when the window does, and when its fonts arrive.
    const resized = new ResizeObserver(place);
    resized.observe(el);
    for (const caption of captions(el)) resized.observe(caption);
    void document.fonts?.ready.then(place);
    return () => {
      live = false;
      img.removeEventListener("load", place);
      resized.disconnect();
    };
  }, [pins]);

  if (!pins.length) return null;
  const shown = spots.some(Boolean);
  return (
    <div ref={layer} data-parallax={parallax} data-looks={shown ? "" : undefined} className={cx("look-layer pointer-events-none absolute inset-0", settle && "hero-settle")}>
      {pins.map((pin, i) => {
        const at = spots[i];
        return at && <LookDot key={`${pin.product.slug}-${i}`} pin={pin} at={at} />;
      })}
      {shown && (
        <p aria-hidden className="look-hint">
          <span className="look-hint-dot" />
          Shop the look
        </p>
      )}
    </div>
  );
}

function LookDot({ pin, at }: { pin: LookPin; at: { left: number; top: number } }) {
  const id = useId();
  const dot = useRef<HTMLButtonElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const { product } = pin;
  const { start, loading, dialog } = useQuickAdd(product.slug, product.title);

  // While its tag is open, the tag follows the dot (the picture floats, drifts and zooms with the
  // page), and closes once the dot has gone off screen.
  useEffect(() => {
    if (!open) return;
    let frame = 0;
    const follow = () => {
      const d = dot.current;
      const t = tag.current;
      if (!d || !t) return;
      const r = d.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return hide(t);
      const { left, top } = tagPlace(r, t.offsetWidth, t.offsetHeight, document.documentElement.clientWidth, window.innerHeight);
      t.style.translate = `${Math.round(left)}px ${Math.round(top)}px`;
      t.dataset.placed = "";
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <>
      <button
        ref={dot}
        type="button"
        popoverTarget={id}
        data-open={open ? "" : undefined}
        aria-label={`${product.title}: see the piece`}
        className="look-dot pointer-events-auto"
        style={{ left: `${at.left}%`, top: `${at.top}%` }}
      >
        <span aria-hidden className="look-dot-core" />
      </button>
      {/* The layer over the picture lets taps through to it (pointer-events: none, which is
          inherited); the tag and the options sheet, shown over everything, take them again. */}
      <div className="pointer-events-auto contents">
        <div
          ref={tag}
          id={id}
          popover="auto"
          role="dialog"
          aria-label={`Shop the look: ${product.title}`}
          onToggle={(e) => {
            setOpen(e.newState === "open");
            if (e.newState === "closed") delete e.currentTarget.dataset.placed;
          }}
          className="look-tag"
        >
          <Link href={`/products/${product.slug}`} className="group flex items-center gap-3">
            <span className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-img bg-bone">
              <CatalogImage src={product.image} alt="" fill sizes="56px" loading="eager" className="object-cover" />
            </span>
            <span className="grid min-w-0 gap-1">
              <span className="line-clamp-2 text-sm leading-snug font-medium group-hover:underline group-hover:underline-offset-4">{product.title}</span>
              <Price price={product.price} compareAt={product.compareAt} maxPrice={product.maxPrice} />
            </span>
          </Link>
          {product.soldOut ? (
            <Link href={`/products/${product.slug}`} className={buttonClass("secondary", "md", "mt-3 w-full")}>
              Sold out · see the piece
            </Link>
          ) : (
            <button
              type="button"
              disabled={loading}
              aria-haspopup="dialog"
              onClick={() => {
                if (tag.current) hide(tag.current);
                void start();
              }}
              className={buttonClass("primary", "md", "mt-3 w-full font-bold")}
            >
              {loading ? "Adding…" : "Add to bag"}
            </button>
          )}
        </div>
        {dialog}
      </div>
    </>
  );
}
