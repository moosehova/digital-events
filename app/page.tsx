import { OrbitHero } from "@/components/ui/orbit-cards-hero";
import { MobileHero } from "@/components/sections/mobile-hero";
import { Features } from "@/components/sections/features";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Designs } from "@/components/sections/designs";
import { Pricing } from "@/components/sections/pricing";
import { Faq } from "@/components/sections/faq";
import { ContactCta } from "@/components/sections/contact-cta";
import { Footer } from "@/components/sections/footer";
import { waLink } from "@/lib/site-config";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f8f0ec] font-['Manrope',system-ui,sans-serif] text-[#2d1431] antialiased">
      <MobileHero />
      <div className="hidden md:block">
        <OrbitHero appHref={waLink()} primaryHref="#pricing" secondaryHref="#designs" />
      </div>
      <Features />
      <HowItWorks />
      <Designs />
      <Pricing />
      <Faq />
      <ContactCta />
      <Footer />
    </main>
  );
}
