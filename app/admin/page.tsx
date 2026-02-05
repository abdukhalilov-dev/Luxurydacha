import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, ImageIcon, Star, DollarSign, TrendingUp, Users } from "lucide-react"

export default async function AdminDashboard() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.user_metadata?.is_admin) {
    redirect("/admin/login")
  }

  // Fetch stats
  const [bookingsResult, reviewsResult, galleryResult] = await Promise.all([
    supabase.from("bookings").select("*", { count: "exact" }),
    supabase.from("reviews").select("*", { count: "exact" }),
    supabase.from("gallery_items").select("*", { count: "exact" }),
  ])

  const pendingBookings = bookingsResult.data?.filter((b) => b.status === "pending").length || 0
  const totalBookings = bookingsResult.count || 0
  const totalReviews = reviewsResult.count || 0
  const totalGalleryItems = galleryResult.count || 0

  // Calculate revenue
  const confirmedBookings =
    bookingsResult.data?.filter((b) => b.status === "confirmed" || b.status === "completed") || []
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + (Number.parseFloat(b.total_price) || 0), 0)

  const stats = [
    {
      title: "Total Bookings",
      value: totalBookings,
      icon: Calendar,
      color: "text-blue-400",
      bgColor: "bg-blue-500/20",
    },
    {
      title: "Pending Bookings",
      value: pendingBookings,
      icon: Users,
      color: "text-amber-400",
      bgColor: "bg-amber-500/20",
    },
    {
      title: "Total Reviews",
      value: totalReviews,
      icon: Star,
      color: "text-yellow-400",
      bgColor: "bg-yellow-500/20",
    },
    {
      title: "Gallery Items",
      value: totalGalleryItems,
      icon: ImageIcon,
      color: "text-purple-400",
      bgColor: "bg-purple-500/20",
    },
    {
      title: "Total Revenue",
      value: `$${totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-emerald-400",
      bgColor: "bg-emerald-500/20",
    },
  ]

  // Recent bookings
  const recentBookings = bookingsResult.data?.slice(0, 5) || []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-white/60 mt-1">Welcome back, {user.email}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-[#1a1a1a] border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/60">{stat.title}</p>
                  <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-[#1a1a1a] border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
            Recent Bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentBookings.length === 0 ? (
            <p className="text-white/60 text-center py-8">No bookings yet</p>
          ) : (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-4 rounded-lg bg-white/5">
                  <div>
                    <p className="font-medium text-white">{booking.guest_name}</p>
                    <p className="text-sm text-white/60">{booking.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-white/80">
                      {new Date(booking.check_in).toLocaleDateString()} -{" "}
                      {new Date(booking.check_out).toLocaleDateString()}
                    </p>
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${
                        booking.status === "confirmed"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : booking.status === "pending"
                            ? "bg-amber-500/20 text-amber-400"
                            : booking.status === "cancelled"
                              ? "bg-red-500/20 text-red-400"
                              : "bg-blue-500/20 text-blue-400"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
