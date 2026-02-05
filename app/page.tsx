import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { AboutSection } from "@/components/about-section"
import { GallerySection } from "@/components/gallery-section"
import { AmenitiesSection } from "@/components/amenities-section"
import { WhyChooseUsSection } from "@/components/why-choose-us-section"
import { BookingSection } from "@/components/booking-section"
import { HouseRulesSection } from "@/components/house-rules-section"
import { ReviewsSection } from "@/components/reviews-section"
import { LocationSection } from "@/components/location-section"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <HeroSection />
      <AboutSection />
      <GallerySection />
      <AmenitiesSection />
      <WhyChooseUsSection />
      <BookingSection />
      <HouseRulesSection />
      <ReviewsSection />
      <LocationSection />
      <Footer />
    </main>
  )
}
