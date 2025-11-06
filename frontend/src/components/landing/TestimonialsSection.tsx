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
    content: 'The analytics dashboard gives us complete visibility into our loan portfolio. We\'ve reduced defaults by 40% since implementing Credora.',
  },
  {
    name: 'Amina Hassan',
    role: 'Financial Advisor',
    content: 'I recommend Credora to all my clients who lend money. It\'s professional, secure, and the automation saves hours every week.',
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-20 md:py-32">
      <div className="container mx-auto px-6 md:px-8 lg:px-12">
        <AnimatedSection className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">
            Loved by Businesses
            <br />
            <span className="text-primary">Around the World</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            See what our customers have to say about their experience
          </p>
        </AnimatedSection>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard
              key={index}
              name={testimonial.name}
              role={testimonial.role}
              content={testimonial.content}
              delay={index * 0.1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
