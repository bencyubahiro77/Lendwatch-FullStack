import {
  Navbar,
  HeroSection,
  FeaturesSection,
  HowItWorksSection,
  CommunitySection,
  FAQSection,
  CTASection,
  Footer
} from '@/components/landing';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CommunitySection />
      <FAQSection />
      <CTASection />
      <Footer />
    </div>
  );
}
