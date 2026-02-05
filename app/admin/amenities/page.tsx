import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import AmenitiesManager from "@/components/admin/amenities-manager"

export default async function AmenitiesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.user_metadata?.is_admin) {
    redirect("/admin/login")
  }

  const { data: amenities } = await supabase.from("amenities").select("*").order("sort_order", { ascending: true })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Amenities</h1>
        <p className="text-white/60 mt-1">Manage property amenities</p>
      </div>

      <AmenitiesManager amenities={amenities || []} />
    </div>
  )
}
