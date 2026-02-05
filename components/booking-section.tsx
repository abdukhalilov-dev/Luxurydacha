'use client'

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { motion, useInView } from "framer-motion"
import { Calendar, Users, CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/contexts/language-context"
import { useCurrency } from "@/contexts/currency-context"

const PRICE_PER_NIGHT_USD = 450

export function BookingSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const { t } = useLanguage()
  const { formatPrice } = useCurrency()

  // 🔹 Statelar + localStorage
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guests, setGuests] = useState("2")

  // 🔹 Refreshdan keyin saqlangan qiymatlarni o'qish
  useEffect(() => {
    const savedCheckIn = localStorage.getItem("booking-check-in")
    const savedCheckOut = localStorage.getItem("booking-check-out")
    const savedGuests = localStorage.getItem("booking-guests")
    if (savedCheckIn) setCheckIn(savedCheckIn)
    if (savedCheckOut) setCheckOut(savedCheckOut)
    if (savedGuests) setGuests(savedGuests)
  }, [])

  // 🔹 Tanlov o'zgarganda localStorage ga yozish
  const handleCheckInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCheckIn(e.target.value)
    localStorage.setItem("booking-check-in", e.target.value)
  }

  const handleCheckOutChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCheckOut(e.target.value)
    localStorage.setItem("booking-check-out", e.target.value)
  }

  const handleGuestsChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setGuests(e.target.value)
    localStorage.setItem("booking-guests", e.target.value)
  }

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    return diff > 0 ? diff : 0
  }

  const nights = calculateNights()
  const totalPrice = nights * PRICE_PER_NIGHT_USD

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alert(
      `Booking request submitted!\n\nCheck-in: ${checkIn}\nCheck-out: ${checkOut}\nGuests: ${guests}\nTotal: ${formatPrice(totalPrice)}`
    )
  }

  return (
    <section id="booking" className="py-24 md:py-32 bg-secondary">
      <div className="container mx-auto px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <p className="text-primary uppercase tracking-[0.2em] text-sm mb-4 font-medium">{t("booking.subtitle")}</p>
          <h2 className="text-4xl md:text-5xl font-serif font-light">
            {t("booking.title1")} <span className="italic">{t("booking.title2")}</span>
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-start max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-card p-8 md:p-10 border border-border rounded-2xl"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="check-in" className="flex items-center gap-2 text-sm font-medium">
                    <Calendar className="w-4 h-4" />
                    {t("booking.checkIn")}
                  </Label>
                  <Input
                    id="check-in"
                    type="date"
                    value={checkIn}
                    onChange={handleCheckInChange}
                    className="bg-background rounded-lg"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="check-out" className="flex items-center gap-2 text-sm font-medium">
                    <CalendarDays className="w-4 h-4" />
                    {t("booking.checkOut")}
                  </Label>
                  <Input
                    id="check-out"
                    type="date"
                    value={checkOut}
                    onChange={handleCheckOutChange}
                    min={checkIn}
                    className="bg-background rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="guests" className="flex items-center gap-2 text-sm font-medium">
                  <Users className="w-4 h-4" />
                  {t("booking.guests")}
                </Label>
                <select
                  id="guests"
                  value={guests}
                  onChange={handleGuestsChange}
                  className="w-full h-10 px-3 bg-background border border-input text-foreground rounded-lg"
                  required
                >
                  {[...Array(10)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} {i === 0 ? t("booking.guest") : t("booking.guestsPlural")}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Summary */}
              <div className="pt-6 border-t border-border space-y-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>
                    {formatPrice(PRICE_PER_NIGHT_USD)} × {nights}{" "}
                    {nights !== 1 ? t("booking.nights") : t("booking.night")}
                  </span>
                  <span>{formatPrice(nights * PRICE_PER_NIGHT_USD)}</span>
                </div>
                <div className="flex justify-between text-lg font-semibold">
                  <span>{t("booking.total")}</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 rounded-full"
                disabled={nights === 0}
              >
                {t("booking.requestBooking")}
              </Button>
            </form>
          </motion.div>

          {/* Calendar / Info Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="space-y-8"
          >
            {/* Info Cards */}
            <div className="bg-card p-8 border border-border rounded-2xl">
              <h3 className="text-2xl font-serif font-light mb-6">{t("booking.pricing")}</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-border">
                  <span className="text-muted-foreground">{t("booking.perNight")}</span>
                  <span className="text-2xl font-semibold">{formatPrice(PRICE_PER_NIGHT_USD)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">{t("booking.minimumStay")}</span>
                  <span>2 {t("booking.nights")}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">{t("booking.maximumGuests")}</span>
                  <span>10 {t("booking.guestsPlural")}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">{t("booking.costTosaturday")}</span>
                  <span>100 {"$"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">{t("booking.costTosunday")}</span>
                  <span>150 {'$'}</span>
                </div>
              </div>
            </div>

            <div className="bg-primary/5 p-8 border border-primary/20 rounded-2xl">
              <h3 className="text-lg font-medium mb-4">{t("booking.instantConfirmation")}</h3>
              <p className="text-muted-foreground leading-relaxed">{t("booking.confirmationText")}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
