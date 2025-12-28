import Link from "next/link";
import DashboardCard from "../components/DashboardCard";
import Route from "../../constants/Route";
import { ShoppingBag, DollarSign, Utensils, Timer } from "lucide-react";
import ActivityFeed from "../components/ActivityFeed";
import { ActivityItem } from "@/types/activity";
import { createServerSupabase } from "@/lib/supabase/server";
import { getRestaurantId } from "@/lib/getRestaurantId";
import ClientOnboardingWizard from "@/components/onboarding/ClientOnboardingWizard";

export default async function Dashboard() {
  const restaurant_id = await getRestaurantId();
  if (!restaurant_id) return null;

  const supabase = await createServerSupabase();

  // Batch fetch data
  const [
    { data: restaurant },
    { count: totalOrders },
    { data: revenueData },
    { count: activeTables },
    { count: pendingOrders },
    { data: recentOrders },
  ] = await Promise.all([
    supabase
      .from("restaurants")
      .select("name")
      .eq("id", restaurant_id)
      .single(),

    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant_id),

    supabase
      .from("orders")
      .select("total")
      .eq("restaurant_id", restaurant_id)
      .eq("status", "completed"),

    supabase
      .from("restaurant_tables")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant_id)
      .eq("is_active", true),

    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant_id)
      .in("status", ["pending", "preparing"]),

    supabase
      .from("orders")
      .select(
        `
        id,
        items,
        created_at,
        restaurant_tables!inner(table_number)
      `
      )
      .eq("restaurant_id", restaurant_id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const revenue =
    revenueData?.reduce((sum, o) => sum + Number(o.total || 0), 0) || 0;
  const restaurantName = restaurant?.name || "Restaurant";

  const activityData: ActivityItem[] =
    recentOrders?.map((order) => ({
      id: order.id,
      table: Number(order.restaurant_tables?.[0]?.table_number || 0),
      time: new Date(order.created_at).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }),
      items: (order.items || []).map((item: any) => ({
        name: item.name || "Unknown",
        quantity: item.quantity || 1,
        price: Number(item.price || 0),
      })),
    })) || [];

  return (
    <section className="p-6 w-full space-y-6">
      {/* Client-only onboarding wizard */}
      <ClientOnboardingWizard />

      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold my-4">
          Welcome back 👋 {restaurantName}
        </h1>
        <p className="text-gray-600 text-sm">
          Here's the latest overview of your restaurant performance
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <DashboardCard
          heading="Total Orders"
          figure={totalOrders || 0}
          accent="orange"
          icon={<ShoppingBag />}
        />
        <DashboardCard
          heading="Revenue"
          figure={Math.round(revenue)}
          accent="green"
          icon={<DollarSign />}
        />
        <DashboardCard
          heading="Active Tables"
          figure={activeTables || 0}
          accent="blue"
          icon={<Utensils />}
        />
        <DashboardCard
          heading="Pending Orders"
          figure={pendingOrders || 0}
          accent="red"
          icon={<Timer />}
        />
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href={Route.TABLES}>
          <DashboardCard heading="Add More Tables" isAddCard />
        </Link>
        <Link href={Route.MENU}>
          <DashboardCard heading="Add More Menu Items" isAddCard />
        </Link>
      </div>

      {activityData.length > 0 && <ActivityFeed activities={activityData} />}
    </section>
  );
}
