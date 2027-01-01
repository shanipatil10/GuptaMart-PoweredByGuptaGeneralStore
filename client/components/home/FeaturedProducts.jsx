// import ProductCard from "@/components/product/ProductCard";

// const FEATURED_PRODUCTS = [
//   {
//     id: "tomatoes",
//     name: "Fresh Tomatoes",
//     category: "Vegetables",
//     unit: "1 kg",
//     price: 40,
//     image: "/images/products/tomatoes.png",
//   },
//   {
//     id: "atta",
//     name: "Aashirvaad Atta",
//     category: "Grains & Pulses",
//     unit: "5 kg",
//     price: 255,
//     image: "/images/products/atta.png",
//   },
//   {
//     id: "milk",
//     name: "Amul Taaza Milk",
//     category: "Dairy",
//     unit: "1 L",
//     price: 32,
//     image: "/images/products/milk.png",
//   },
//   {
//     id: "parle-g",
//     name: "Parle-G Biscuits",
//     category: "Snacks",
//     unit: "200 g",
//     price: 20,
//     image: "/images/products/parle-g.png",
//   },
// ];

// /**
//  * FeaturedProducts
//  * "Popular Groceries" section. Static placeholder data for now — this
//  * array is the seam where the Express + MySQL API will plug in later.
//  */
// export default function FeaturedProducts() {
//   return (
//     <section className="bg-[#f4f4ee] py-16 md:py-24">
//       <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
//         <span className="text-xs font-semibold uppercase tracking-[0.05em] text-[#1c6d24]">
//           Featured
//         </span>
//         <h2 className="mt-2 text-[28px] font-semibold leading-[36px] tracking-tight text-[#1a1c19] md:text-[32px] md:leading-[40px]">
//           Popular Groceries
//         </h2>

//         <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-4 md:gap-6">
//           {FEATURED_PRODUCTS.map((product) => (
//             <ProductCard key={product.id} product={product} />
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/product/ProductCard";
import api from "@/lib/api";

function resolveProductImage(item = {}) {
  const name = String(item.name || "").toLowerCase();

  if (item.image_url) {
    return item.image_url;
  }

  if (name.includes("butter")) {
    return "/images/products/Amul-Butter-100g.jpg";
  }

  if (name.includes("milk")) {
    return "/images/products/milk.png";
  }

  if (name.includes("tomato")) {
    return "/images/products/tomatoes.png";
  }

  if (name.includes("atta")) {
    return "/images/products/atta.png";
  }

  if (name.includes("parle") || name.includes("biscuit")) {
    return "/images/products/parle-g.png";
  }

  return "/images/products/milk.png";
}

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      try {
        const response = await api.get("/products");

        if (!response.data.success) {
          throw new Error("Unable to load products");
        }

        if (!cancelled) {
          setProducts(response.data.products || []);
        }
      } catch (err) {
        console.error("Fetch Products Error:", err);

        if (!cancelled) {
          setError("Unable to load products. Please try again later.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="bg-[#f4f4ee] py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <span className="text-xs font-semibold uppercase tracking-[0.05em] text-[#1c6d24]">
          Featured
        </span>

        <h2 className="mt-2 text-[28px] font-semibold leading-[36px] tracking-tight text-[#1a1c19] md:text-[32px] md:leading-[40px]">
          Popular Groceries
        </h2>

        {loading && (
          <p className="mt-8 text-sm text-gray-600">
            Loading fresh products...
          </p>
        )}

        {!loading && error && (
          <p role="alert" className="mt-8 text-sm text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="mt-8 text-sm text-gray-600">
            No products are available right now.
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="mt-8 grid grid-cols-2 gap-5 md:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={{
                  ...product,
                  category: "Groceries",
                  price: Number(product.price),
                  image: resolveProductImage(product),
                  href: `/product/${product.id}`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
