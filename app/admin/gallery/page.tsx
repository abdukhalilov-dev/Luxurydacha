import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import GalleryManager from "@/components/admin/gallery-manager"

export default async function GalleryPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.user_metadata?.is_admin) {
    redirect("/admin/login")
  }

  const { data: galleryItems } = await supabase
    .from("gallery_items")
    .select("*")
    .order("sort_order", { ascending: true })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Gallery</h1>
        <p className="text-white/60 mt-1">Manage property images</p>
      </div>

      <GalleryManager items={galleryItems || []} />
    </div>
  )
}
