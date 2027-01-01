"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/product/ProductCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function resolveProductImage(item) {
  const name = String(item.name || "").toLowerCase();
  if (item.image_url) return item.image_url;
  if (name.includes("butter")) return "/images/products/Amul-Butter-100g.jpg";
  if (name.includes("milk")) return "/images/products/milk.png";
  if (name.includes("tomato")) return "/images/products/tomatoes.png";
  if (name.includes("atta")) return "/images/products/atta.png";
  if (name.includes("biscuit") || name.includes("parle")) return "/images/products/parle-g.png";
  return "/images/products/milk.png";
}

function resolveCategoryImage(category) {
  if (category.image_url) return category.image_url;

  const name = String(category.name || category.slug || "").toLowerCase();
  const knownNames = ["vegetables", "dessert", "dairy", "grains", "snacks", "household"];
  const slug = knownNames.find((item) => name.includes(item));
  return slug
    ? `/images/categories/${slug}.png`
    : "/images/categories/vegetables.png";
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      try {
        const [categoriesResponse, productsResponse] = await Promise.all([
          fetch(`${API_URL}/categories`, { cache: "no-store" }),
          fetch(`${API_URL}/products`, { cache: "no-store" }),
        ]);

        const [categoriesData, productsData] = await Promise.all([
          categoriesResponse.json(),
          productsResponse.json(),
        ]);

        setCategories(categoriesData.categories || []);
        setProducts(
          (productsData.products || [])
            .filter((item) => item.is_active !== 0)
            .map((item) => ({
              ...item,
              id: String(item.id),
              name: item.name,
              category: categoriesData.categories?.find(
                (category) => String(category.id) === String(item.category_id)
              )?.name || "Groceries",
              category_id: String(item.category_id),
              unit: item.unit || "1 unit",
              price: Number(item.price),
              stock: Number(item.stock),
              image: resolveProductImage(item),
              href: `/product/${item.id}`,
            }))
        );
      } catch (error) {
        console.error("Failed to load categories:", error);
        setCategories([]);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#fafaf4]">
        <section className="mx-auto max-w-[1280px] px-5 pb-8 pt-12 sm:px-6 sm:pt-16 lg:px-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#1c6d24]">
            GuptaMart
          </p>

          <h1 className="text-[32px] font-semibold leading-10 tracking-[-0.01em] text-[#1a1c19] sm:text-[40px] sm:leading-[48px]">
            Shop by Category
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-6 text-[#40493d]">
            Fresh groceries and everyday essentials, all in one place.
          </p>
        </section>

        <section className="mx-auto max-w-[1280px] px-5 pb-14 sm:px-6 lg:px-16">
          {loading ? (
            <p className="text-sm text-[#707a6c]">Loading categories...</p>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categories.map((category) => (
                <a
                  key={category.id}
                  href={`#category-${category.id}`}
                  className="group w-[145px] shrink-0 overflow-hidden rounded-2xl bg-white shadow-[0_4px_20px_rgba(45,66,50,0.06)] transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="relative aspect-square overflow-hidden bg-[#ebf7ea]">
                    <Image
                      src={resolveCategoryImage(category)}
                      alt={category.name}
                      fill
                      sizes="145px"
                      className="object-cover"
                    />
                  </div>
                  <div className="px-3 py-3 text-center">
                    <span className="text-sm font-semibold text-[#1a1c19]">{category.name}</span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>

        <section className="mx-auto max-w-[1280px] space-y-14 px-5 pb-20 sm:px-6 lg:px-16">
          {loading ? (
            <p className="text-sm text-[#707a6c]">Loading fresh products...</p>
          ) : products.length === 0 ? (
            <p className="text-sm text-[#707a6c]">No active products are available.</p>
          ) : (
            categories.map((category) => {
              const categoryProducts = products.filter(
                (product) => String(product.category_id) === String(category.id)
              );
              if (categoryProducts.length === 0) return null;

              return (
                <section key={category.id} id={`category-${category.id}`} className="scroll-mt-24">
                  <h2 className="mb-5 text-[24px] font-semibold tracking-[-0.01em] text-[#1a1c19]">
                    {category.name}
                  </h2>
                  <div className="flex gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {categoryProducts.map((product) => (
                      <div key={product.id} className="w-[250px] shrink-0 sm:w-[270px] lg:w-[280px]">
                        <ProductCard product={product} />
                      </div>
                    ))}
                  </div>
                </section>
              );
            })
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
