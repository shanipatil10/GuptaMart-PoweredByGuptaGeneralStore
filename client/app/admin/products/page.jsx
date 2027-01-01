
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import {
  ArrowLeft,
  Package,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
} from "lucide-react";

const INITIAL_FORM = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category_id: "",
  unit: "",
  image_url: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const [productsResponse, categoriesResponse] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
      ]);

      setProducts(productsResponse.data.products || []);
      setCategories(categoriesResponse.data.categories || []);
    } catch (err) {
      console.error("Admin Products Fetch Error:", err);

      setError(
        err.response?.data?.message || "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccessMessage("");
  };

  const openEditForm = (product) => {
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? ""),
      category_id: String(product.category_id ?? ""),
      unit: product.unit || "",
      image_url: product.image_url || "",
    });

    setEditingId(product.id);
    setShowForm(true);
    setError("");
    setSuccessMessage("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(INITIAL_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        category_id: Number(form.category_id),
        unit: form.unit.trim(),
        image_url: form.image_url.trim(),
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, productData);

        setSuccessMessage("Product updated successfully.");
      } else {
        await api.post("/products", productData);

        setSuccessMessage("Product added successfully.");
      }

      closeForm();
      await fetchProducts();
    } catch (err) {
      console.error("Product Save Error:", err);

      setError(
        err.response?.data?.message || "Failed to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccessMessage("");

      await api.delete(`/products/${product.id}`);

      setProducts((prev) =>
        prev.filter((item) => item.id !== product.id)
      );

      setSuccessMessage("Product deleted successfully.");
    } catch (err) {
      console.error("Product Delete Error:", err);

      setError(
        err.response?.data?.message || "Failed to delete product."
      );
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f8f5] p-5 text-[#202820] sm:p-8">
      <div className="mx-auto max-w-[1500px]">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/admin"
              className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#1e5631]"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf3eb] text-[#1e5631]">
                <Package size={23} />
              </div>

              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Product Management
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Manage store products, prices and stock.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchProducts}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openAddForm}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1e5631] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#174326]"
            >
              <Plus size={17} />
              Add Product
            </button>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
            {successMessage}
          </div>
        )}

        {/* Product Form */}
        {showForm && (
          <section className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>

              <button
                onClick={closeForm}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Product Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Product Name *
                  </label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    required
                    maxLength={150}
                    placeholder="Enter product name"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#1e5631]"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Category *
                  </label>

                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#1e5631]"
                  >
                    <option value="">Select Category</option>

                    {categories.map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Price (₹) *
                  </label>

                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleInputChange}
                    required
                    min="0.01"
                    step="0.01"
                    placeholder="Enter price"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#1e5631]"
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Stock Quantity *
                  </label>

                  <input
                    type="number"
                    name="stock"
                    value={form.stock}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="1"
                    placeholder="Enter stock"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#1e5631]"
                  />
                </div>

                {/* Unit */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Unit *
                  </label>

                  <input
                    name="unit"
                    value={form.unit}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. 500g, 1 litre, 1 packet"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#1e5631]"
                  />
                </div>

                {/* Image URL */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Image URL
                  </label>

                  <input
                    name="image_url"
                    value={form.image_url}
                    onChange={handleInputChange}
                    placeholder="Enter product image URL"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#1e5631]"
                  />
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Enter product description"
                    className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#1e5631]"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#1e5631] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#174326] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Product"
                    : "Add Product"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Products Table */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 p-5 sm:px-6">
            <h2 className="text-lg font-bold">All Products</h2>

            <p className="mt-1 text-sm text-gray-400">
              {loading
                ? "Loading products..."
                : `${products.length} products found`}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50">
                <tr className="text-xs uppercase tracking-wide text-gray-400">
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">Price</th>
                  <th className="px-6 py-4 font-semibold">Stock</th>
                  <th className="px-6 py-4 font-semibold">Unit</th>
                  <th className="px-6 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-sm text-gray-500"
                    >
                      Loading products...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-sm text-gray-500"
                    >
                      No products found.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => {
                    const categoryName =
                      categories.find(
                        (category) =>
                          String(category.id) ===
                          String(product.category_id)
                      )?.name || "Groceries";

                    return (
                      <tr
                        key={product.id}
                        className="transition hover:bg-gray-50/70"
                      >
                        <td className="px-6 py-4">
                          <p className="text-sm font-semibold">
                            {product.name}
                          </p>

                          <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                            {product.description || "No description"}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-500">
                          {categoryName}
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold">
                          ₹
                          {Number(product.price).toLocaleString(
                            "en-IN"
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                              Number(product.stock) <= 10
                                ? "bg-rose-50 text-rose-600"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {product.stock} units
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-500">
                          {product.unit || "—"}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditForm(product)}
                              title="Edit Product"
                              className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(product)}
                              title="Delete Product"
                              className="rounded-lg bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
