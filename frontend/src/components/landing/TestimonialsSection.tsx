import { AnimatedSection } from './AnimatedSection';
import { TestimonialCard } from './TestimonialCard';

const testimonials = [
  {
    name: 'Sarah Williams',
    role: 'Small Business Owner',
    content: 'Credora transformed how I manage my business loans. The AI insights help me make better lending decisions, and the MoMo integration makes repayments effortless.',
  },
  {
    name: 'David Smith',
    role: 'Microfinance Manager',
    content: "The analytics dashboard gives us complete visibility into our loan portfolio. We've reduced defaults by 40% since implementing Credora.",
  },
  {
    name: 'Amina Hassan',
    role: 'Financial Advisor',
    content: "I recommend Credora to all my clients who lend money. It's professional, secure, and the automation saves hours every week.",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 md:py-28">
      <div className="container mx-auto px-6 md:px-8 lg:px-12">
        <AnimatedSection className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider mb-5">
            Testimonials
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-4 tracking-tight">
            Trusted by Businesses{' '}
            <span className="text-primary">Around Africa</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            See what our customers have to say about their experience with Credora.
          </p>
        </AnimatedSection>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard
              key={index}
              name={testimonial.name}
              role={testimonial.role}
              content={testimonial.content}
              delay={index * 0.12}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
