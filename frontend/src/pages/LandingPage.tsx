import {
  Navbar,
  HeroSection,
  TrustSection,
  FeaturesSection,
  TestimonialsSection,
  FAQSection,
  CTASection,
  Footer
} from '@/components/landing';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <TrustSection />
      <FeaturesSection />
      <TestimonialsSection />
      <FAQSection />
      <Footer />
    </div>
  );
}
