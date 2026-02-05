"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, DollarSign } from "lucide-react"

interface Pricing {
  id: string
  name: string
  name_ru?: string
  name_uz?: string
  price_usd: number
  price_type: "per_night" | "flat" | "per_person"
  is_active: boolean
}

export default function PricingManager({ pricing }: { pricing: Pricing[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingPricing, setEditingPricing] = useState<Pricing | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const [form, setForm] = useState({
    name: "",
    name_ru: "",
    name_uz: "",
    price_usd: 0,
    price_type: "per_night" as Pricing["price_type"],
  })

  const resetForm = () => {
    setForm({
      name: "",
      name_ru: "",
      name_uz: "",
      price_usd: 0,
      price_type: "per_night",
    })
    setEditingPricing(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const supabase = createClient()

    if (editingPricing) {
      await supabase
        .from("pricing")
        .update({ ...form })
        .eq("id", editingPricing.id)
    } else {
      await supabase.from("pricing").insert([{ ...form }])
    }

    setIsLoading(false)
    setIsOpen(false)
    resetForm()
    router.refresh()
  }

  const toggleActive = async (id: string, isActive: boolean) => {
    const supabase = createClient()
    await supabase.from("pricing").update({ is_active: !isActive }).eq("id", id)
    router.refresh()
  }

  const deletePricing = async (id: string) => {
    if (!confirm("Are you sure you want to delete this pricing?")) return
    const supabase = createClient()
    await supabase.from("pricing").delete().eq("id", id)
    router.refresh()
  }

  const openEdit = (item: Pricing) => {
    setEditingPricing(item)
    setForm({
      name: item.name,
      name_ru: item.name_ru || "",
      name_uz: item.name_uz || "",
      price_usd: item.price_usd,
      price_type: item.price_type,
    })
    setIsOpen(true)
  }

  const priceTypeLabels = {
    per_night: "Per Night",
    flat: "Flat Fee",
    per_person: "Per Person",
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
              Add Pricing
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1a1a1a] border-white/10 max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white">{editingPricing ? "Edit Pricing" : "Add New Pricing"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-white/80">Price (USD)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.price_usd}
                    onChange={(e) => setForm({ ...form, price_usd: Number.parseFloat(e.target.value) || 0 })}
                    required
                    className="bg-[#2a2a2a] border-white/20 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white/80">Price Type</Label>
                  <Select
                    value={form.price_type}
                    onValueChange={(value: Pricing["price_type"]) => setForm({ ...form, price_type: value })}
                  >
                    <SelectTrigger className="bg-[#2a2a2a] border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#2a2a2a] border-white/10">
                      <SelectItem value="per_night">Per Night</SelectItem>
                      <SelectItem value="flat">Flat Fee</SelectItem>
                      <SelectItem value="per_person">Per Person</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
                {isLoading ? "Saving..." : editingPricing ? "Update Pricing" : "Add Pricing"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pricing.length === 0 ? (
          <Card className="bg-[#1a1a1a] border-white/10 col-span-full">
            <CardContent className="py-12 text-center text-white/60">
              <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
              No pricing yet. Add your first pricing item!
            </CardContent>
          </Card>
        ) : (
          pricing.map((item) => (
            <Card key={item.id} className="bg-[#1a1a1a] border-white/10">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                        <DollarSign className="h-5 w-5 text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">{item.name}</h3>
                        <p className="text-xs text-white/40">{priceTypeLabels[item.price_type]}</p>
                      </div>
                    </div>
                    <p className="text-2xl font-bold text-emerald-400">${item.price_usd}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Switch checked={item.is_active} onCheckedChange={() => toggleActive(item.id, item.is_active)} />
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(item)}
                        className="text-white/60 hover:text-white"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deletePricing(item.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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
