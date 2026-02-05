import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import PricingManager from "@/components/admin/pricing-manager"

export default async function PricingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.user_metadata?.is_admin) {
    redirect("/admin/login")
  }

  const { data: pricing } = await supabase.from("pricing").select("*").order("created_at", { ascending: true })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Pricing</h1>
        <p className="text-white/60 mt-1">Manage pricing and rates</p>
      </div>

      <PricingManager pricing={pricing || []} />
    </div>
  )
}
