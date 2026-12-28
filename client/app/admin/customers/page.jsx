
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "@/lib/api";
import {
  Users,
  ArrowLeft,
  RefreshCw,
  Search,
  UserRound,
  ShieldCheck,
  Shield,
} from "lucide-react";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users");

      const data = response.data.users || response.data;

      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Customers Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load customers"
      );
    } finally {
      setLoading(false);
    }
  };


const handleRoleChange = async (customer) => {
  const newRole =
    customer.role === "admin" ? "customer" : "admin";

  const confirmed = window.confirm(
    `Are you sure you want to make this user ${newRole}?`
  );

  if (!confirmed) return;

  try {
    setError("");

    await api.patch(`/users/${customer.id}/role`, {
      role: newRole,
    });

    await fetchCustomers();
  } catch (err) {
    console.error("Role Change Error:", err);

    setError(
      err.response?.data?.message ||
        "Failed to update user role"
    );
  }
};


  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter((customer) => {
    const searchValue = search.toLowerCase();

    return (
      String(customer.name || customer.full_name || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(customer.email || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(customer.phone || customer.mobile || "")
        .toLowerCase()
        .includes(searchValue)
    );
  });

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
              <Users size={27} />
            </div>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Customer Management
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                View and manage your store customers.
              </p>
            </div>
          </div>

          <button
            onClick={fetchCustomers}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </div>

      {/* Customer Count */}
      <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Total Customers
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {loading ? "..." : customers.length}
            </h2>
          </div>

          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <Users size={24} />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
        <Search size={18} className="text-gray-400" />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers by name, email or phone..."
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>

      {/* Customers Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 p-5">
          <h2 className="text-lg font-bold">All Customers</h2>

          <p className="mt-1 text-sm text-gray-400">
            {filteredCustomers.length} customers found
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wide text-gray-400">
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Email</th>
                <th className="px-6 py-4 font-semibold">Phone</th>
                <th className="px-6 py-4 font-semibold">Joined Date</th>
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold">Action</th>

              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-gray-500"
                  >
                    Loading customers...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-red-500"
                  >
                    {error}
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-gray-500"
                  >
                    No customers found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eaf3eb] text-[#1e5631]">
                          <UserRound size={19} />
                        </div>

                        <span className="text-sm font-semibold">
                          {customer.name ||
                            customer.full_name ||
                            "N/A"}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {customer.email || "N/A"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {customer.phone ||
                        customer.mobile ||
                        "N/A"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {customer.created_at
                        ? new Date(
                            customer.created_at
                          ).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "N/A"}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                        {customer.role || "Customer"}
                      </span>
                    </td>

<td className="px-6 py-4">
  <button
    onClick={() => handleRoleChange(customer)}
    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
      customer.role === "admin"
        ? "bg-red-50 text-red-600 hover:bg-red-100"
        : "bg-[#eaf3eb] text-[#1e5631] hover:bg-[#dcebdd]"
    }`}
  >
    {customer.role === "admin"
      ? "Make Customer"
      : "Make Admin"}
  </button>
</td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
