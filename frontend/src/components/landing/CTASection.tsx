import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';
import { AnimatedSection } from './AnimatedSection';

export function CTASection() {
  const navigate = useNavigate();

  return (
    <section className="py-20 md:py-28">
      <AnimatedSection>
        <div className="container mx-auto px-5 sm:px-8 md:px-10 lg:px-16 xl:px-20">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary/90 to-blue-600 p-10 sm:p-14 md:p-16 text-center shadow-2xl shadow-primary/20">
            {/* Decorative orbs */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />
            <div className="absolute top-1/2 left-1/4 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-white text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Join 50+ Users Today
              </div>

              <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
                Start Managing Your Loans
                <br />
                <span className="text-white/80 font-semibold">with Credora Today</span>
              </h2>

              <p className="text-white/80 text-base md:text-lg">
                Join users who trust Credora to manage their lending activities — for free.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <Button
                  size="lg"
                  onClick={() => navigate('/signup')}
                  className="rounded-full bg-white text-primary hover:bg-white/90 shadow-xl font-semibold group transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{ touchAction: 'manipulation' }}
                >
                  Get Started — It's Free
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/login')}
                  className="rounded-full border-white/50 text-white bg-transparent hover:bg-white/15 hover:border-white/80 font-semibold transition-all active:scale-[0.98]"
                  style={{ touchAction: 'manipulation' }}
                >
                  Sign In
                </Button>
              </div>
            </div>
          </div>
        </div>
      </AnimatedSection>
    </section>
  );
}
