import Link from "next/link";
import { formatMoney } from "@/lib/money";
import type { ProductCard } from "@/lib/types";
import CatalogImage from "../ui/CatalogImage";
import { SectionHeader } from "./SectionHeader";

/**
 * The archive (Concrete): every piece on one wall of photos, edge to edge, the way streetwear
 * labels keep their archives. Pointing at a photo names the piece, numbers it and prices it; each
 * is a way into the piece's page.
 */
export default function Archive({ products, currency }: { products: ProductCard[]; currency: string }) {
  const pieces = products.filter((p) => p.image_url).slice(0, 24);
  if (pieces.length < 6) return null;
  return (
    <section aria-labelledby="archive-title" className="mt-16 md:mt-24">
      <div className="container-page">
        <SectionHeader eyebrow={`${pieces.length} pieces`} title="The archive" href="/shop" linkLabel="Shop everything" id="archive-title" />
      </div>
      <ul className="concrete-archive grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
        {pieces.map((p, i) => (
          <li key={p.id}>
            <Link href={`/products/${p.slug}`} className="concrete-archive-cell group relative block aspect-square overflow-hidden bg-bone">
              <CatalogImage src={p.image_url} alt="" fill sizes="(min-width: 1024px) 17vw, (min-width: 640px) 25vw, 34vw" className="object-cover transition duration-500 group-hover:scale-[1.06]" />
              <span className="concrete-archive-label absolute inset-x-0 bottom-0 grid gap-0.5 bg-black/80 px-2.5 py-2 text-white">
                <span className="font-mono text-[10px] text-white/70 tabular-nums">[{String(i + 1).padStart(3, "0")}]</span>
                <span className="truncate text-[12px] font-bold tracking-[0.04em] uppercase">{p.title}</span>
                <span className="font-mono text-[11px] tabular-nums">{formatMoney(p.price, currency)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
