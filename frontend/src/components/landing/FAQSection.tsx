import { AnimatedSection } from './AnimatedSection';
import { FAQItem } from './FAQItem';

const faqs = [
  {
    question: 'What is Credora?',
    answer: 'Credora is a comprehensive loan management platform that helps individuals and businesses track loans, manage borrowers, and make data-driven lending decisions with AI-powered insights.',
  },
  {
    question: 'How does the AI recommendation system work?',
    answer: 'Our AI analyzes borrower repayment patterns, loan history, and risk factors to provide intelligent recommendations on lending limits and creditworthiness, helping you make smarter decisions.',
  },
  {
    question: 'Is my financial data secure?',
    answer: 'Absolutely. We use bank-grade encryption, secure authentication with HttpOnly cookies, and follow industry best practices to ensure your data is protected at all times.',
  },
  {
    question: 'Does Credora integrate with Mobile Money?',
    answer: 'Yes! We support MTN Mobile Money (MoMo) integration for seamless payment processing and automated loan repayment tracking.',
  },
  {
    question: 'Can I access Credora on mobile devices?',
    answer: 'Yes, Credora is fully responsive and works perfectly on all devices - smartphones, tablets, and desktops.',
  },
];

export function FAQSection() {
  return (
    <section className="py-20 md:py-32 bg-primary/5 dark:bg-primary/5">
      <div className="container mx-auto px-6 md:px-8 lg:px-12">
        <div className="max-w-5xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">
              Frequently
              <br />
              <span className="text-primary">Asked Questions</span>
            </h2>
            <p className="text-base text-muted-foreground">
              Everything you need to know about Credora
            </p>
          </AnimatedSection>
          
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            {/* FAQ List */}
            <div className="lg:col-span-2">
              <div className="bg-card/50 backdrop-blur-sm rounded-2xl border border-border/50 p-6 md:p-8">
                {faqs.map((faq, index) => (
                  <FAQItem
                    key={index}
                    question={faq.question}
                    answer={faq.answer}
                    delay={index * 0.05}
                  />
                ))}
              </div>
            </div>

            {/* Side content */}
            <div className="space-y-6">
              {/* Quick Links Card */}
              <AnimatedSection delay={0.2}>
                <div className="bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 p-6">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Quick Start
                  </h3>
                  <ul className="space-y-3 text-sm">
                    <li>
                      <a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        Getting Started Guide
                      </a>
                    </li>
                    <li>
                      <a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        Video Tutorials
                      </a>
                    </li>
                    <li>
                      <a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        API Documentation
                      </a>
                    </li>
                    <li>
                      <a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        Integration Help
                      </a>
                    </li>
                  </ul>
                </div>
              </AnimatedSection>

              {/* Stats Card */}
              <AnimatedSection delay={0.3}>
                <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent rounded-xl border border-primary/20 p-6">
                  <h3 className="font-semibold mb-4">By the Numbers</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="text-2xl font-bold text-primary">1,000+</div>
                      <div className="text-xs text-muted-foreground">Active Users</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-primary">$2M+</div>
                      <div className="text-xs text-muted-foreground">Loans Managed</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-primary">99.9%</div>
                      <div className="text-xs text-muted-foreground">Uptime</div>
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            </div>
          </div>

          {/* Still have questions CTA */}
          <AnimatedSection delay={0.5}>
            <div className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border/50 p-8 text-center">
              <div className="max-w-2xl mx-auto">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-3">Still Have Questions?</h3>
                <p className="text-muted-foreground mb-6">
                  Can't find the answer you're looking for? Our friendly support team would love to hear from you.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <a 
                    href="mailto:support@lendwatch.com"
                    className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                  >
                    Email Support
                  </a>
                  <a 
                    href="#"
                    className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-border hover:bg-secondary transition-colors"
                  >
                    Browse Help Center
                  </a>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}
