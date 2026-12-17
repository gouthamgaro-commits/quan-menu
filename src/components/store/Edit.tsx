import Link from "next/link";
import type { ProductCard } from "@/lib/types";
import CatalogImage from "../ui/CatalogImage";
import { cx } from "../ui/controls";
import Price from "./Price";

/**
 * The edit (Maison): the newest pieces laid out like a fashion magazine's spread, a large photo
 * and smaller ones around it, each numbered and captioned with its name and price, beside a few
 * words and a way into the shop.
 */
export default function Edit({ products, eyebrow }: { products: ProductCard[]; eyebrow: string }) {
  const pieces = products.filter((p) => p.image_url).slice(0, 4);
  if (pieces.length < 3) return null;
  const [lead, ...rest] = pieces;
  const piece = (p: ProductCard, n: number, sizes: string, className?: string) => (
    <figure className={cx("maison-piece", className)} data-reveal>
      <Link href={`/products/${p.slug}`} className="group block">
        <span className="relative block aspect-[3/4] overflow-hidden bg-bone">
          <CatalogImage src={p.image_url} alt={p.image_alt || p.title} fill sizes={sizes} className="object-cover transition duration-[1.2s] ease-out group-hover:scale-[1.03]" />
        </span>
        <figcaption className="mt-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-x-3 text-[13px]">
          <span className="text-[10px] font-medium tracking-[0.2em] text-taupe tabular-nums">{String(n).padStart(2, "0")}</span>
          <span className="truncate group-hover:underline group-hover:underline-offset-4">{p.title}</span>
          <Price price={p.price} compareAt={p.compare_at_price} maxPrice={p.max_price} className="justify-end" />
        </figcaption>
      </Link>
    </figure>
  );
  return (
    <section aria-labelledby="edit-title" className="container-page mt-20 md:mt-32">
      {/* Two rows on wide screens: the words over the fourth piece on the left, the lead piece
          across both rows in the middle, two pieces stacked on the right. */}
      <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-12 md:gap-y-14">
        <div className="col-span-2 md:col-[1/5] md:row-[1] md:self-end md:pr-8" data-reveal>
          <p className="text-[11px] font-medium tracking-[0.28em] text-accent uppercase">{eyebrow}</p>
          <h2 id="edit-title" className="mt-4 font-serif text-5xl leading-none md:text-6xl">The edit</h2>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-taupe">The pieces we keep reaching for this season, chosen from what has just landed.</p>
          <Link href="/shop?sort=newest" className="maison-cta-ink mt-8 inline-flex">Shop the edit</Link>
        </div>
        {piece(lead, 1, "(min-width: 768px) 42vw, 100vw", "col-span-2 md:col-[5/10] md:row-[1/3] md:self-center")}
        {rest[0] && piece(rest[0], 2, "(min-width: 768px) 25vw, 50vw", "md:col-[10/13] md:row-[1] md:self-start")}
        {rest[1] && piece(rest[1], 3, "(min-width: 768px) 25vw, 50vw", "md:col-[10/13] md:row-[2] md:self-end")}
        {rest[2] && piece(rest[2], 4, "(min-width: 768px) 20vw, 50vw", "hidden md:col-[2/5] md:row-[2] md:block md:self-end")}
      </div>
    </section>
  );
}
