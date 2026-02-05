"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Eye, EyeOff, Sparkles } from "lucide-react"

interface Amenity {
  id: string
  icon: string
  name: string
  name_ru?: string
  name_uz?: string
  description?: string
  description_ru?: string
  description_uz?: string
  category: string
  sort_order: number
  is_published: boolean
}

export default function AmenitiesManager({ amenities }: { amenities: Amenity[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingAmenity, setEditingAmenity] = useState<Amenity | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const [form, setForm] = useState({
    icon: "Wifi",
    name: "",
    name_ru: "",
    name_uz: "",
    description: "",
    description_ru: "",
    description_uz: "",
    category: "general",
    sort_order: 0,
  })

  const resetForm = () => {
    setForm({
      icon: "Wifi",
      name: "",
      name_ru: "",
      name_uz: "",
      description: "",
      description_ru: "",
      description_uz: "",
      category: "general",
      sort_order: amenities.length,
    })
    setEditingAmenity(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const supabase = createClient()

    if (editingAmenity) {
      await supabase
        .from("amenities")
        .update({ ...form })
        .eq("id", editingAmenity.id)
    } else {
      await supabase.from("amenities").insert([{ ...form }])
    }

    setIsLoading(false)
    setIsOpen(false)
    resetForm()
    router.refresh()
  }

  const togglePublish = async (id: string, isPublished: boolean) => {
    const supabase = createClient()
    await supabase.from("amenities").update({ is_published: !isPublished }).eq("id", id)
    router.refresh()
  }

  const deleteAmenity = async (id: string) => {
    if (!confirm("Are you sure you want to delete this amenity?")) return
    const supabase = createClient()
    await supabase.from("amenities").delete().eq("id", id)
    router.refresh()
  }

  const openEdit = (amenity: Amenity) => {
    setEditingAmenity(amenity)
    setForm({
      icon: amenity.icon,
      name: amenity.name,
      name_ru: amenity.name_ru || "",
      name_uz: amenity.name_uz || "",
      description: amenity.description || "",
      description_ru: amenity.description_ru || "",
      description_uz: amenity.description_uz || "",
      category: amenity.category,
      sort_order: amenity.sort_order,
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
              Add Amenity
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1a1a1a] border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white">{editingAmenity ? "Edit Amenity" : "Add New Amenity"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-white/80">Icon Name (Lucide icon)</Label>
                <Input
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  required
                  placeholder="Wifi, Car, Coffee, etc."
                  className="bg-[#2a2a2a] border-white/20 text-white"
                />
                <p className="text-xs text-white/40 mt-1">
                  Use Lucide icon names: Wifi, Car, Coffee, Utensils, TreePine, etc.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-white/80">Name (EN)</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white/80">Name (RU)</Label>
                  <Input
                    value={form.name_ru}
                    onChange={(e) => setForm({ ...form, name_ru: e.target.value })}
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white/80">Name (UZ)</Label>
                  <Input
                    value={form.name_uz}
                    onChange={(e) => setForm({ ...form, name_uz: e.target.value })}
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
              </div>

              <div>
                <Label className="text-white/80">Description (EN)</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="bg-[#2a2a2a] border-white/20 text-white"
                  rows={2}
                />
              </div>
              <div>
                <Label className="text-white/80">Description (RU)</Label>
                <Textarea
                  value={form.description_ru}
                  onChange={(e) => setForm({ ...form, description_ru: e.target.value })}
                  className="bg-[#2a2a2a] border-white/20 text-white"
                  rows={2}
                />
              </div>
              <div>
                <Label className="text-white/80">Description (UZ)</Label>
                <Textarea
                  value={form.description_uz}
                  onChange={(e) => setForm({ ...form, description_uz: e.target.value })}
                  className="bg-[#2a2a2a] border-white/20 text-white"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-white/80">Category</Label>
                  <Input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white/80">Sort Order</Label>
                  <Input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: Number.parseInt(e.target.value) || 0 })}
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
                {isLoading ? "Saving..." : editingAmenity ? "Update Amenity" : "Add Amenity"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {amenities.length === 0 ? (
          <Card className="bg-[#1a1a1a] border-white/10 col-span-full">
            <CardContent className="py-12 text-center text-white/60">
              <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
              No amenities yet. Add your first amenity!
            </CardContent>
          </Card>
        ) : (
          amenities.map((amenity) => (
            <Card key={amenity.id} className="bg-[#1a1a1a] border-white/10">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                        <span className="text-emerald-400 text-xs">{amenity.icon}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">{amenity.name}</h3>
                        <p className="text-xs text-white/40">{amenity.category}</p>
                      </div>
                      {!amenity.is_published && (
                        <span className="px-2 py-1 text-xs rounded bg-amber-500/20 text-amber-400">Draft</span>
                      )}
                    </div>
                    {amenity.description && <p className="text-white/60 text-sm">{amenity.description}</p>}
                  </div>
                  <div className="flex items-center gap-1 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePublish(amenity.id, amenity.is_published)}
                      className="text-white/60 hover:text-white"
                    >
                      {amenity.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(amenity)}
                      className="text-white/60 hover:text-white"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteAmenity(amenity.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </>
  )
}
