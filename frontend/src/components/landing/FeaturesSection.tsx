import { AnimatedSection } from './AnimatedSection';
import { FeatureCard } from './FeatureCard';
import { features } from './stats';

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 md:py-28 relative">
      {/* Subtle background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/3 to-transparent pointer-events-none" />

      <div className="container mx-auto px-6 md:px-8 lg:px-12 relative">
        <AnimatedSection className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider mb-5">
            Features
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-4 tracking-tight">
            Everything You Need to{' '}
            <span className="text-primary">Lend with Confidence</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Powerful tools designed to simplify your financial management and help you make smarter lending decisions.
          </p>
        </AnimatedSection>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              gradient={feature.gradient}
              delay={index * 0.08}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
