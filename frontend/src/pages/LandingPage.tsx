import {
  Navbar,
  HeroSection,
  // TrustSection,
  FeaturesSection,
  FAQSection,
  Footer
} from '@/components/landing';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      {/* <TrustSection /> */}
      <FeaturesSection />
      <FAQSection />
      <Footer />
    </div>
  );
}
