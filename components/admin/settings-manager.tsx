"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Settings } from "lucide-react"

interface Setting {
  id: string
  key: string
  value_en?: string
  value_ru?: string
  value_uz?: string
  value_type: "text" | "number" | "boolean" | "json"
}

export default function SettingsManager({ settings }: { settings: Setting[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingSetting, setEditingSetting] = useState<Setting | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const [form, setForm] = useState({
    key: "",
    value_en: "",
    value_ru: "",
    value_uz: "",
    value_type: "text" as Setting["value_type"],
  })

  const resetForm = () => {
    setForm({
      key: "",
      value_en: "",
      value_ru: "",
      value_uz: "",
      value_type: "text",
    })
    setEditingSetting(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const supabase = createClient()

    if (editingSetting) {
      await supabase
        .from("site_settings")
        .update({ ...form, updated_at: new Date().toISOString() })
        .eq("id", editingSetting.id)
    } else {
      await supabase.from("site_settings").insert([{ ...form }])
    }

    setIsLoading(false)
    setIsOpen(false)
    resetForm()
    router.refresh()
  }

  const deleteSetting = async (id: string) => {
    if (!confirm("Are you sure you want to delete this setting?")) return
    const supabase = createClient()
    await supabase.from("site_settings").delete().eq("id", id)
    router.refresh()
  }

  const openEdit = (setting: Setting) => {
    setEditingSetting(setting)
    setForm({
      key: setting.key,
      value_en: setting.value_en || "",
      value_ru: setting.value_ru || "",
      value_uz: setting.value_uz || "",
      value_type: setting.value_type,
    })
    setIsOpen(true)
  }

  return (
    <>
      <div className="flex justify-end">
        <Dialog
          open={isOpen}
          onOpenChange={(open) => {
            setIsOpen(open)
            if (!open) resetForm()
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Setting
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1a1a1a] border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white">{editingSetting ? "Edit Setting" : "Add New Setting"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-white/80">Key</Label>
                <Input
                  value={form.key}
                  onChange={(e) => setForm({ ...form, key: e.target.value })}
                  required
                  placeholder="site_title, contact_phone, etc."
                  className="bg-[#2a2a2a] border-white/20 text-white"
                  disabled={!!editingSetting}
                />
              </div>

              <div>
                <Label className="text-white/80">Value (EN)</Label>
                <Textarea
                  value={form.value_en}
                  onChange={(e) => setForm({ ...form, value_en: e.target.value })}
                  className="bg-[#2a2a2a] border-white/20 text-white"
                  rows={3}
                />
              </div>
              <div>
                <Label className="text-white/80">Value (RU)</Label>
                <Textarea
                  value={form.value_ru}
                  onChange={(e) => setForm({ ...form, value_ru: e.target.value })}
                  className="bg-[#2a2a2a] border-white/20 text-white"
                  rows={3}
                />
              </div>
              <div>
                <Label className="text-white/80">Value (UZ)</Label>
                <Textarea
                  value={form.value_uz}
                  onChange={(e) => setForm({ ...form, value_uz: e.target.value })}
                  className="bg-[#2a2a2a] border-white/20 text-white"
                  rows={3}
                />
              </div>

              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
                {isLoading ? "Saving..." : editingSetting ? "Update Setting" : "Add Setting"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-[#1a1a1a] border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Site Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {settings.length === 0 ? (
            <p className="text-white/60 text-center py-12">No settings yet. Add your first setting!</p>
          ) : (
            <div className="space-y-4">
              {settings.map((setting) => (
                <div key={setting.id} className="flex items-start justify-between p-4 rounded-lg bg-white/5">
                  <div className="flex-1">
                    <p className="font-mono text-sm text-emerald-400">{setting.key}</p>
                    <p className="text-white/80 mt-1">
                      {setting.value_en || <span className="text-white/40">No value</span>}
                    </p>
                    {setting.value_ru && <p className="text-white/60 text-sm mt-1">RU: {setting.value_ru}</p>}
                    {setting.value_uz && <p className="text-white/60 text-sm mt-1">UZ: {setting.value_uz}</p>}
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(setting)}
                      className="text-white/60 hover:text-white"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteSetting(setting.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}
