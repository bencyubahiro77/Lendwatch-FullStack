import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { AnimatedSection } from './AnimatedSection';

export function CTASection() {
  const navigate = useNavigate();

  return (
    <section className="py-20 md:py-32">
      <AnimatedSection>
        <div className="container mx-auto px-6 md:px-8 lg:px-12">
          <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-primary/80 rounded-3xl p-12 md:p-16 text-center">
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
            
            <div className="relative z-10">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6">
                Start Your Financial
                <br />
                Journey with Credora!
              </h2>
              <p className="text-base md:text-lg text-white/90 mb-8 max-w-2xl mx-auto">
                Join thousands of users who trust Credora to manage their lending activities
              </p>
              <Button 
                size="lg" 
                variant="secondary" 
                onClick={() => navigate('/signup')}
                className="rounded-full shadow-xl group"
              >
                Get Started Now
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        </div>
      </AnimatedSection>
    </section>
  );
}
