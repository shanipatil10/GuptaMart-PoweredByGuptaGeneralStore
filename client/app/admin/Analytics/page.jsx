
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "@/lib/api";
import {
  ArrowLeft,
  RefreshCw,
  ChartNoAxesCombined,
  IndianRupee,
  TrendingUp,
  Package,
} from "lucide-react";

export default function AnalyticsPage() {
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const [revenueResponse, productsResponse] = await Promise.all([
        api.get("/orders/admin/monthly-revenue"),
        api.get("/orders/admin/top-selling-products"),
      ]);

      const revenueData =
        revenueResponse.data.revenue ||
        revenueResponse.data.monthlyRevenue ||
        revenueResponse.data.data ||
        revenueResponse.data;

      const productsData =
        productsResponse.data.products ||
        productsResponse.data.topProducts ||
        productsResponse.data.data ||
        productsResponse.data;

      setMonthlyRevenue(
        Array.isArray(revenueData) ? revenueData : []
      );

      setTopProducts(
        Array.isArray(productsData) ? productsData : []
      );
    } catch (err) {
      console.error("Analytics Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load analytics data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const totalRevenue = monthlyRevenue.reduce(
    (sum, item) =>
      sum + Number(item.revenue || item.total_revenue || 0),
    0
  );

  const maxRevenue = Math.max(
    ...monthlyRevenue.map((item) =>
      Number(item.revenue || item.total_revenue || 0)
    ),
    1
  );

  return (
    <div className="min-h-screen bg-[#f7f8f5] p-5 text-[#202820] sm:p-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/admin"
          className="mb-5 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#1e5631]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf3eb] text-[#1e5631]">
              <ChartNoAxesCombined size={27} />
            </div>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Store Analytics
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Monitor revenue and product performance.
              </p>
            </div>
          </div>

          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Revenue (Analytics)
              </p>

              <h2 className="mt-3 text-3xl font-bold">
                {loading
                  ? "..."
                  : `₹${totalRevenue.toLocaleString("en-IN")}`}
              </h2>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <IndianRupee size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Top Selling Products
              </p>

              <h2 className="mt-3 text-3xl font-bold">
                {loading ? "..." : topProducts.length}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Package size={24} />
            </div>
          </div>
        </div>
      </section>

      {/* Monthly Revenue Chart */}
      <section className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="text-[#1e5631]" size={22} />

            <h2 className="text-lg font-bold">
              Monthly Revenue
            </h2>
          </div>

          <p className="mt-1 text-sm text-gray-400">
            Revenue generated month by month
          </p>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-gray-500">
            Loading revenue data...
          </p>
        ) : monthlyRevenue.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">
            No revenue data available.
          </p>
        ) : (
          <div className="flex h-72 items-end gap-3 overflow-x-auto border-b border-gray-100 pb-2 sm:gap-5">
            {monthlyRevenue.map((item, index) => {
              const revenue = Number(
                item.revenue || item.total_revenue || 0
              );

              const height = (revenue / maxRevenue) * 100;

              return (
                <div
                  key={item.month || item.month_name || index}
                  className="flex h-full min-w-[55px] flex-1 flex-col items-center justify-end"
                >
                  <span className="mb-2 text-xs font-semibold text-gray-600">
                    ₹{revenue.toLocaleString("en-IN")}
                  </span>

                  <div
                    className="w-full max-w-16 rounded-t-lg bg-[#1e5631] transition-all hover:bg-[#2c7544]"
                    style={{
                      height: `${Math.max(height, 3)}%`,
                    }}
                    title={`Revenue: ₹${revenue}`}
                  />

                  <span className="mt-3 text-center text-xs text-gray-500">
                    {item.month_name ||
                      item.month ||
                      item.month_year ||
                      `Month ${index + 1}`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Top Selling Products */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 p-5">
          <h2 className="text-lg font-bold">
            Top Selling Products
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Products ranked by quantity sold
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wide text-gray-400">
                <th className="px-6 py-4 font-semibold">Product</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Units Sold</th>
                <th className="px-6 py-4 font-semibold">Revenue</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-10 text-center text-sm text-gray-500"
                  >
                    Loading top products...
                  </td>
                </tr>
              ) : topProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-10 text-center text-sm text-gray-500"
                  >
                    No product sales data available.
                  </td>
                </tr>
              ) : (
                topProducts.map((product, index) => (
                  <tr
                    key={product.id || product.product_id || index}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 text-sm font-semibold">
                      {product.name ||
                        product.product_name ||
                        "N/A"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {product.category || "N/A"}
                    </td>

                    <td className="px-6 py-4 text-sm font-medium">
                      {Number(
                        product.total_sold ||
                          product.quantity_sold ||
                          product.total_quantity ||
                          0
                      ).toLocaleString("en-IN")}
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-[#1e5631]">
                      ₹
                      {Number(
                        product.total_revenue ||
                          product.revenue ||
                          0
                      ).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
