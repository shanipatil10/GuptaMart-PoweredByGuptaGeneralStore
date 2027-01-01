export function resolveProductImage(product) {
  if (product?.image_url) {
    return product.image_url;
  }

  if (product?.image) {
    return product.image;
  }

  const name = String(product?.name || "").toLowerCase();

  if (name.includes("butter")) {
    return "/images/products/Amul-Butter-100g.jpg";
  }

  if (name.includes("milk") || name.includes("lassi")) {
    return "/images/products/milk.png";
  }

  if (name.includes("tomato")) {
    return "/images/products/tomatoes.png";
  }

  if (name.includes("atta")) {
    return "/images/products/atta.png";
  }

  if (name.includes("biscuit") || name.includes("parle")) {
    return "/images/products/parle-g.png";
  }

  return "/images/products/milk.png";
}