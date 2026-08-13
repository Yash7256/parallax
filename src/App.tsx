import { Atmosphere } from '@/components/chrome/Atmosphere'
import { Cursor } from '@/components/chrome/Cursor'
import { Navbar } from '@/components/chrome/Navbar'
import { CTASection } from '@/components/sections/CTASection'
import { CityPinned } from '@/components/sections/CityPinned'
import { DemoSection } from '@/components/sections/DemoSection'
import { ExperienceSection } from '@/components/sections/ExperienceSection'
import { Footer } from '@/components/sections/Footer'
import { Hero } from '@/components/sections/Hero'
import { WebCoreSection } from '@/components/sections/WebCoreSection'
import { MediaSection } from '@/components/sections/MediaSection'
import { ShowcaseSection } from '@/components/sections/ShowcaseSection'

export default function App() {
  return (
    <div className="relative min-h-screen bg-void text-ink">
      <Atmosphere />
      <Cursor />
      <Navbar />
      <main>
        <Hero />
        <CityPinned />
        <WebCoreSection />
        <ExperienceSection />
        <DemoSection />
        <ShowcaseSection />
        <MediaSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}