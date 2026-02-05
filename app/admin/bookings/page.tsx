import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import BookingsTable from "@/components/admin/bookings-table"

export default async function BookingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.user_metadata?.is_admin) {
    redirect("/admin/login")
  }

  const { data: bookings } = await supabase.from("bookings").select("*").order("created_at", { ascending: false })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Bookings</h1>
        <p className="text-white/60 mt-1">Manage all booking requests</p>
      </div>

      <BookingsTable bookings={bookings || []} />
    </div>
  )
}
