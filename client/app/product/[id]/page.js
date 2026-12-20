  import { notFound } from "next/navigation";
  import Navbar from "@/components/layout/Navbar";
  import Footer from "@/components/layout/Footer";
  import ProductCard from "@/components/product/ProductCard";
  import ProductDetails from "@/components/product/ProductDetails";
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  function resolveProductImage(item = {}) {
    const name = String(item.name || item.product_name || "").toLowerCase();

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

  async function fetchProductById(id) {
    const [response, categoriesResponse] = await Promise.all([
      fetch(
        `${API_URL}/products/${encodeURIComponent(id)}`,
        { cache: "no-store" }
      ),
      fetch(`${API_URL}/categories`, { cache: "no-store" }),
    ]);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Product API failed: ${response.status}`);
  }

  const [data, categoriesData] = await Promise.all([
    response.json(),
    categoriesResponse.ok ? categoriesResponse.json() : { categories: [] },
  ]);

  if (!data.success || !data.product) {
    throw new Error("Invalid product API response");
  }

  const item = data.product;
  const image = resolveProductImage(item);
  const category =
    (categoriesData.categories || []).find(
      (entry) => String(entry.id) === String(item.category_id)
    ) || null;

  return {
    ...item,
    id: String(item.id),
    category: category?.name || "Groceries",
    categoryHref: category
      ? `/categories#category-${category.id}`
      : "/categories",
    unit: item.unit || "1 unit",
    price: Number(item.price),
    image,
    gallery: [image],
    highlights: [],
  };
}


async function fetchRelatedProducts(currentProductId) {
const [productsResponse, categoriesResponse] = await Promise.all([
  fetch(`${API_URL}/products`, { cache: "no-store" }),
  fetch(`${API_URL}/categories`, { cache: "no-store" }),
]);

if (!productsResponse.ok) {
  throw new Error(`Products API failed: ${productsResponse.status}`);
}

const [data, categoriesData] = await Promise.all([
  productsResponse.json(),
  categoriesResponse.ok ? categoriesResponse.json() : { categories: [] },
]);

if (!data.success || !Array.isArray(data.products)) {
  throw new Error("Invalid products API response");
}

const categories = categoriesData.categories || [];

return data.products
    .filter(
    (item) => String(item.id) !== String(currentProductId) && item.is_active !== 0
    )
    .slice(0, 3)
    .map((item) => ({
      ...item,
      id: String(item.id),
      category:
        categories.find(
          (category) => String(category.id) === String(item.category_id)
        )?.name || "Groceries",
      unit: item.unit || "1 unit",
      price: Number(item.price),
      image: resolveProductImage(item),
      href: `/product/${item.id}`,
    }));
}


  export async function generateMetadata({ params }) {
    const { id } = await params;
    const product = await fetchProductById(id);

    if (!product) {
      return { title: "Product Not Found | GuptaMart" };
    }

    return {
      title: `${product.name} | GuptaMart`,
      description: product.description,
    };
  }

  export default async function ProductPage({ params }) {
    const { id } = await params;
    const product = await fetchProductById(id);

    if (!product) {
      notFound();
    }

   // const relatedProducts = getRelatedProducts(product.id, 3);
   const relatedProducts = await fetchRelatedProducts(product.id);

    return (
      <>
        <Navbar />

        <main className="min-h-screen bg-[#fafaf4]">
          <div className="mx-auto max-w-[1280px] px-5 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-16">
            <ProductDetails product={product} />
          </div>

          {relatedProducts.length > 0 && (
            <section className="mx-auto max-w-[1280px] px-5 pb-20 sm:px-6 lg:px-16">
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#1c6d24]">
                    Curated For You
                  </p>
                  <h2 className="text-[24px] font-semibold leading-8 tracking-[-0.01em] text-[#1a1c19] sm:text-[28px] sm:leading-9">
                    You Might Also Like
                  </h2>
                </div>
                <a
                  href="/categories"
                  className="hidden text-sm font-semibold text-[#1c6d24] transition-opacity hover:opacity-70 sm:block"
                >
                  See all products
                </a>
              </div>

              <div className="grid grid-cols-2 gap-5 md:gap-6 lg:grid-cols-3">
                {relatedProducts.map((relatedProduct) => (
                  <ProductCard key={relatedProduct.id} product={relatedProduct} />
                ))}
              </div>
            </section>
          )}
        </main>

        <Footer />
      </>
    );
  }