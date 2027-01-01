 "use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import api from "@/lib/api";

function resolveCategoryImage(category) {
  if (category.image_url) return category.image_url;

  const name = String(category.name || category.slug || "").toLowerCase();
  const knownNames = ["vegetables", "dessert", "dairy", "grains", "snacks", "household"];
  const slug = knownNames.find((item) => name.includes(item));
  return slug
    ? `/images/categories/${slug}.png`
    : "/images/categories/vegetables.png";
}

export default function CategoryGrid() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await api.get("/categories");
        if (!cancelled && response.data.success) {
          setCategories(response.data.categories || []);
        }
      } catch (error) {
        console.error("Failed to load categories:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="bg-[#fafaf4] py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <span className="text-xs font-semibold uppercase tracking-[0.05em] text-[#1c6d24]">
          Categories
        </span>
        <h2 className="mt-2 text-[28px] font-semibold leading-[36px] tracking-tight text-[#1a1c19] md:text-[32px] md:leading-[40px]">
          Shop by Category
        </h2>

        {loading ? (
          <p className="mt-8 text-sm text-[#707a6c]">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="mt-8 text-sm text-[#707a6c]">No categories are available.</p>
        ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-6">
          {categories.map((category) => (
            <Link key={category.id} href={`/categories#category-${category.id}`} className="group">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#ebf7ea]">
                <Image
                  src={resolveCategoryImage(category)}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                />
              </div>
              <p className="mt-3 text-center text-sm font-medium text-[#1a1c19] sm:text-base">
                {category.name}
              </p>
            </Link>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}