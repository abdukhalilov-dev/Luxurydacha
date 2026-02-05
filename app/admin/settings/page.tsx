import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import SettingsManager from "@/components/admin/settings-manager"

export default async function SettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.user_metadata?.is_admin) {
    redirect("/admin/login")
  }

  const { data: settings } = await supabase.from("site_settings").select("*").order("key", { ascending: true })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-white/60 mt-1">Manage site settings and configuration</p>
      </div>

      <SettingsManager settings={settings || []} />
    </div>
  )
}
