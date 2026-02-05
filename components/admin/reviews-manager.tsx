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
import { Plus, Star, Trash2, Edit, Eye, EyeOff } from "lucide-react"

interface Review {
  id: string
  author_name: string
  author_name_ru?: string
  author_name_uz?: string
  content: string
  content_ru?: string
  content_uz?: string
  rating: number
  date: string
  is_published: boolean
}

export default function ReviewsManager({ reviews }: { reviews: Review[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingReview, setEditingReview] = useState<Review | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const [form, setForm] = useState({
    author_name: "",
    author_name_ru: "",
    author_name_uz: "",
    content: "",
    content_ru: "",
    content_uz: "",
    rating: 5,
  })

  const resetForm = () => {
    setForm({
      author_name: "",
      author_name_ru: "",
      author_name_uz: "",
      content: "",
      content_ru: "",
      content_uz: "",
      rating: 5,
    })
    setEditingReview(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const supabase = createClient()

    if (editingReview) {
      await supabase
        .from("reviews")
        .update({ ...form })
        .eq("id", editingReview.id)
    } else {
      await supabase.from("reviews").insert([{ ...form, date: new Date().toISOString().split("T")[0] }])
    }

    setIsLoading(false)
    setIsOpen(false)
    resetForm()
    router.refresh()
  }

  const togglePublish = async (id: string, isPublished: boolean) => {
    const supabase = createClient()
    await supabase.from("reviews").update({ is_published: !isPublished }).eq("id", id)
    router.refresh()
  }

  const deleteReview = async (id: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return
    const supabase = createClient()
    await supabase.from("reviews").delete().eq("id", id)
    router.refresh()
  }

  const openEdit = (review: Review) => {
    setEditingReview(review)
    setForm({
      author_name: review.author_name,
      author_name_ru: review.author_name_ru || "",
      author_name_uz: review.author_name_uz || "",
      content: review.content,
      content_ru: review.content_ru || "",
      content_uz: review.content_uz || "",
      rating: review.rating,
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
              Add Review
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1a1a1a] border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white">{editingReview ? "Edit Review" : "Add New Review"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-white/80">Author Name (EN)</Label>
                  <Input
                    value={form.author_name}
                    onChange={(e) => setForm({ ...form, author_name: e.target.value })}
                    required
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white/80">Author Name (RU)</Label>
                  <Input
                    value={form.author_name_ru}
                    onChange={(e) => setForm({ ...form, author_name_ru: e.target.value })}
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white/80">Author Name (UZ)</Label>
                  <Input
                    value={form.author_name_uz}
                    onChange={(e) => setForm({ ...form, author_name_uz: e.target.value })}
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
              </div>

              <div>
                <Label className="text-white/80">Content (EN)</Label>
                <Textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  required
                  className="bg-[#2a2a2a] border-white/20 text-white"
                  rows={3}
                />
              </div>
              <div>
                <Label className="text-white/80">Content (RU)</Label>
                <Textarea
                  value={form.content_ru}
                  onChange={(e) => setForm({ ...form, content_ru: e.target.value })}
                  className="bg-[#2a2a2a] border-white/20 text-white"
                  rows={3}
                />
              </div>
              <div>
                <Label className="text-white/80">Content (UZ)</Label>
                <Textarea
                  value={form.content_uz}
                  onChange={(e) => setForm({ ...form, content_uz: e.target.value })}
                  className="bg-[#2a2a2a] border-white/20 text-white"
                  rows={3}
                />
              </div>

              <div>
                <Label className="text-white/80">Rating</Label>
                <div className="flex gap-2 mt-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm({ ...form, rating: star })}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`h-8 w-8 transition-colors ${
                          star <= form.rating ? "text-yellow-400 fill-yellow-400" : "text-white/20"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
                {isLoading ? "Saving..." : editingReview ? "Update Review" : "Add Review"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {reviews.length === 0 ? (
          <Card className="bg-[#1a1a1a] border-white/10">
            <CardContent className="py-12 text-center text-white/60">
              No reviews yet. Add your first review!
            </CardContent>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id} className="bg-[#1a1a1a] border-white/10">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-white">{review.author_name}</h3>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-white/20"
                            }`}
                          />
                        ))}
                      </div>
                      {!review.is_published && (
                        <span className="px-2 py-1 text-xs rounded bg-amber-500/20 text-amber-400">Draft</span>
                      )}
                    </div>
                    <p className="text-white/80 text-sm">{review.content}</p>
                    <p className="text-white/40 text-xs mt-2">{new Date(review.date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePublish(review.id, review.is_published)}
                      className="text-white/60 hover:text-white"
                    >
                      {review.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(review)}
                      className="text-white/60 hover:text-white"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteReview(review.id)}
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
