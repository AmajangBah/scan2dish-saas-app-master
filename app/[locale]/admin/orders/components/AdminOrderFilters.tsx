"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface Restaurant {
  id: string;
  name: string;
}

export default function AdminOrderFilters({
  restaurants,
}: {
  restaurants: Restaurant[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const restaurant = searchParams.get("restaurant") || "";
  const status = searchParams.get("status") || "";

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    router.push(`/admin/orders?${params.toString()}`);
  }

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center gap-4">
        {/* Restaurant Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Restaurant
          </label>
          <select
            value={restaurant}
            onChange={(e) => updateParam("restaurant", e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">All Restaurants</option>
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => updateParam("status", e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="preparing">Preparing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
    </div>
  );
}
