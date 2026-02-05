"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Check, X, Clock, CheckCircle } from "lucide-react"

interface Booking {
  id: string
  guest_name: string
  email: string
  phone: string
  check_in: string
  check_out: string
  guests: number
  message?: string
  status: "pending" | "confirmed" | "cancelled" | "completed"
  total_price?: number
  created_at: string
}

export default function BookingsTable({ bookings }: { bookings: Booking[] }) {
  const [isUpdating, setIsUpdating] = useState<string | null>(null)
  const router = useRouter()

  const updateStatus = async (id: string, status: Booking["status"]) => {
    setIsUpdating(id)
    const supabase = createClient()

    await supabase.from("bookings").update({ status, updated_at: new Date().toISOString() }).eq("id", id)

    router.refresh()
    setIsUpdating(null)
  }

  const getStatusBadge = (status: Booking["status"]) => {
    const styles = {
      pending: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      confirmed: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      cancelled: "bg-red-500/20 text-red-400 border-red-500/30",
      completed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    }

    const icons = {
      pending: Clock,
      confirmed: Check,
      cancelled: X,
      completed: CheckCircle,
    }

    const Icon = icons[status]

    return (
      <Badge variant="outline" className={styles[status]}>
        <Icon className="h-3 w-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  return (
    <Card className="bg-[#1a1a1a] border-white/10">
      <CardHeader>
        <CardTitle className="text-white">All Bookings</CardTitle>
      </CardHeader>
      <CardContent>
        {bookings.length === 0 ? (
          <p className="text-white/60 text-center py-12">No bookings yet</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="text-white/60">Guest</TableHead>
                <TableHead className="text-white/60">Contact</TableHead>
                <TableHead className="text-white/60">Dates</TableHead>
                <TableHead className="text-white/60">Guests</TableHead>
                <TableHead className="text-white/60">Status</TableHead>
                <TableHead className="text-white/60">Price</TableHead>
                <TableHead className="text-white/60 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking.id} className="border-white/10 hover:bg-white/5">
                  <TableCell className="font-medium text-white">{booking.guest_name}</TableCell>
                  <TableCell className="text-white/80">
                    <div className="text-sm">{booking.email}</div>
                    <div className="text-xs text-white/60">{booking.phone}</div>
                  </TableCell>
                  <TableCell className="text-white/80">
                    <div className="text-sm">{new Date(booking.check_in).toLocaleDateString()}</div>
                    <div className="text-xs text-white/60">to {new Date(booking.check_out).toLocaleDateString()}</div>
                  </TableCell>
                  <TableCell className="text-white/80">{booking.guests}</TableCell>
                  <TableCell>{getStatusBadge(booking.status)}</TableCell>
                  <TableCell className="text-white/80">
                    {booking.total_price ? `$${booking.total_price}` : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-white/60 hover:text-white"
                          disabled={isUpdating === booking.id}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-[#2a2a2a] border-white/10">
                        <DropdownMenuItem
                          onClick={() => updateStatus(booking.id, "confirmed")}
                          className="text-emerald-400 focus:text-emerald-400 focus:bg-emerald-500/10"
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Confirm
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => updateStatus(booking.id, "completed")}
                          className="text-blue-400 focus:text-blue-400 focus:bg-blue-500/10"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark Completed
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => updateStatus(booking.id, "cancelled")}
                          className="text-red-400 focus:text-red-400 focus:bg-red-500/10"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Cancel
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
