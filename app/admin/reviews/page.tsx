import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import ReviewsManager from "@/components/admin/reviews-manager"

export default async function ReviewsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.user_metadata?.is_admin) {
    redirect("/admin/login")
  }

  const { data: reviews } = await supabase.from("reviews").select("*").order("created_at", { ascending: false })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Reviews</h1>
        <p className="text-white/60 mt-1">Manage customer reviews</p>
      </div>

      <ReviewsManager reviews={reviews || []} />
    </div>
  )
}
