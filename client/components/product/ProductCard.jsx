"use client";

import { useState} from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Check } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { resolveProductImage } from "@/lib/product-image";

/**
 * ProductCard
 * Reusable card for grocery items.
 *
 * Expected product shape:
 * { id, name, category, unit, price, image, href? }
 *
 * Routing: by default the card links to /product/{id}. Pass an explicit
 * href to override this, or set href to null to keep the card non-clickable.
 * The Add button is intentionally kept as a sibling of the Link so the
 * card click and the cart action remain independent and accessible.
 */
export default function ProductCard({ product }) {
  const [justAdded, setJustAdded] = useState(false);
  const { addToCart } = useCart();
  const isOutOfStock = Number(product.stock) <= 0;
  const [imageLoaded, setImageLoaded] = useState(false);
const [imageFailed, setImageFailed] = useState(false);

  const href =
    product.href === null ? null : product.href ?? `/product/${product.id}`;
    
    const imageSrc = resolveProductImage(product);
   
    

  function handleAdd() {
  if (isOutOfStock) return;

  addToCart(
  {
    ...product,
    image: imageSrc,
  },
  1
);


  setJustAdded(true);

  setTimeout(() => {
    setJustAdded(false);
  }, 1500);
}

  const cardBody = (
    <>
      
<div className="relative aspect-square overflow-hidden rounded-xl bg-[#ebf7ea]">
  {!imageLoaded && (
    <div className="absolute inset-0 flex items-center justify-center bg-[#ebf7ea]">
      <span className="text-sm font-medium capitalize text-[#4e6452]">
        {product.name}
      </span>
    </div>
  )}

  {!imageFailed && (
    <Image
      src={imageSrc}      
      alt={product.name}
      fill
      unoptimized
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
      
      className={`object-cover transition-opacity duration-300 ${
        imageLoaded ? "opacity-100" : "opacity-0"
      }`}
      
      onLoad={() => setImageLoaded(true)}
      onError={() => {
        setImageFailed(true);
        setImageLoaded(false);
      }}
    />
  )}
</div>


      <div className="mt-3 space-y-1 pr-14">
        <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#4e6452]">
          {product.category} • {product.unit}
        </p>

        <h3 className="text-sm font-semibold text-[#1a1c19] sm:text-base">
          {product.name}
        </h3>

        <span className="block text-base font-semibold text-[#1a1c19] sm:text-lg">
          ₹{product.price}
        </span>
      </div>
    </>
  );

  return (
  <div className="group relative rounded-2xl bg-white p-3 shadow-[0_4px_20px_rgba(45,66,50,0.06)] transition-shadow duration-200 hover:shadow-[0_8px_30px_rgba(45,66,50,0.1)]">
    {href ? (
      <Link
        href={href}
        aria-label={`View ${product.name}`}
        className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1c6d24] focus-visible:ring-offset-2"
      >
        {cardBody}
      </Link>
    ) : (
      <div className="block">{cardBody}</div>
    )}

    <button
      type="button"
      onClick={handleAdd}
      disabled={isOutOfStock}
      aria-label={
        isOutOfStock
          ? `${product.name} is out of stock`
          : `Add ${product.name} to cart`
      }
      className={`absolute bottom-3 right-3 flex h-8 items-center gap-1 rounded-full px-3 text-xs font-semibold transition-all duration-200 active:scale-95 ${
        isOutOfStock
          ? "cursor-not-allowed bg-gray-200 text-gray-500"
          : justAdded
          ? "bg-[#88d982] text-[#0b2012]"
          : "bg-[#1c6d24] text-white hover:bg-[#155a1d]"
      }`}
    >
      {isOutOfStock ? (
        "Out of Stock"
      ) : justAdded ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Added
        </>
      ) : (
        <>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add
        </>
      )}
    </button>
  </div>
)}