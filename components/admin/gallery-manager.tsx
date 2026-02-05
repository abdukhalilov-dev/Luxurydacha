"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Eye, EyeOff, ImageIcon } from "lucide-react"
import Image from "next/image"

interface GalleryItem {
  id: string
  image_url: string
  category: string
  alt_text?: string
  alt_text_ru?: string
  alt_text_uz?: string
  sort_order: number
  is_published: boolean
}

const categories = [
  { value: "exterior", label: "Exterior" },
  { value: "interior", label: "Interior" },
  { value: "amenities", label: "Amenities" },
  { value: "surroundings", label: "Surroundings" },
]

export default function GalleryManager({ items }: { items: GalleryItem[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const [form, setForm] = useState({
    image_url: "",
    category: "exterior",
    alt_text: "",
    alt_text_ru: "",
    alt_text_uz: "",
    sort_order: 0,
  })

  const resetForm = () => {
    setForm({
      image_url: "",
      category: "exterior",
      alt_text: "",
      alt_text_ru: "",
      alt_text_uz: "",
      sort_order: items.length,
    })
    setEditingItem(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const supabase = createClient()

    if (editingItem) {
      await supabase
        .from("gallery_items")
        .update({ ...form })
        .eq("id", editingItem.id)
    } else {
      await supabase.from("gallery_items").insert([{ ...form }])
    }

    setIsLoading(false)
    setIsOpen(false)
    resetForm()
    router.refresh()
  }

  const togglePublish = async (id: string, isPublished: boolean) => {
    const supabase = createClient()
    await supabase.from("gallery_items").update({ is_published: !isPublished }).eq("id", id)
    router.refresh()
  }

  const deleteItem = async (id: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return
    const supabase = createClient()
    await supabase.from("gallery_items").delete().eq("id", id)
    router.refresh()
  }

  const openEdit = (item: GalleryItem) => {
    setEditingItem(item)
    setForm({
      image_url: item.image_url,
      category: item.category,
      alt_text: item.alt_text || "",
      alt_text_ru: item.alt_text_ru || "",
      alt_text_uz: item.alt_text_uz || "",
      sort_order: item.sort_order,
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
              Add Image
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1a1a1a] border-white/10 max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white">{editingItem ? "Edit Image" : "Add New Image"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-white/80">Image URL</Label>
                <Input
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  required
                  placeholder="https://example.com/image.jpg"
                  className="bg-[#2a2a2a] border-white/20 text-white"
                />
              </div>

              <div>
                <Label className="text-white/80">Category</Label>
                <Select value={form.category} onValueChange={(value) => setForm({ ...form, category: value })}>
                  <SelectTrigger className="bg-[#2a2a2a] border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#2a2a2a] border-white/10">
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-white/80">Alt Text (EN)</Label>
                  <Input
                    value={form.alt_text}
                    onChange={(e) => setForm({ ...form, alt_text: e.target.value })}
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white/80">Alt Text (RU)</Label>
                  <Input
                    value={form.alt_text_ru}
                    onChange={(e) => setForm({ ...form, alt_text_ru: e.target.value })}
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white/80">Alt Text (UZ)</Label>
                  <Input
                    value={form.alt_text_uz}
                    onChange={(e) => setForm({ ...form, alt_text_uz: e.target.value })}
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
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

              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
                {isLoading ? "Saving..." : editingItem ? "Update Image" : "Add Image"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.length === 0 ? (
          <Card className="bg-[#1a1a1a] border-white/10 col-span-full">
            <CardContent className="py-12 text-center text-white/60">
              <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              No images yet. Add your first image!
            </CardContent>
          </Card>
        ) : (
          items.map((item) => (
            <Card key={item.id} className="bg-[#1a1a1a] border-white/10 overflow-hidden group">
              <div className="relative aspect-square">
                <Image
                  src={item.image_url || "/placeholder.svg"}
                  alt={item.alt_text || "Gallery image"}
                  fill
                  className="object-cover"
                />
                {!item.is_published && (
                  <div className="absolute top-2 left-2 px-2 py-1 text-xs rounded bg-amber-500/90 text-white">
                    Draft
                  </div>
                )}
                <div className="absolute top-2 right-2 px-2 py-1 text-xs rounded bg-black/70 text-white capitalize">
                  {item.category}
                </div>
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => togglePublish(item.id, item.is_published)}
                    className="text-white hover:bg-white/20"
                  >
                    {item.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(item)}
                    className="text-white hover:bg-white/20"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteItem(item.id)}
                    className="text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </>
  )
}
