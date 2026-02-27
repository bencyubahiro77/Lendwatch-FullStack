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
    <section id="faq" className="py-20 md:py-28 bg-primary/5 dark:bg-primary/5">
      <div className="container mx-auto px-6 md:px-8 lg:px-12">
        <div className="max-w-5xl mx-auto">
          <AnimatedSection className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider mb-5">
              FAQ
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-4 tracking-tight">
              Frequently{' '}
              <span className="text-primary">Asked Questions</span>
            </h2>
            <p className="text-base text-muted-foreground">
              Everything you need to know about Credora
            </p>
          </AnimatedSection>

          <div className="gap-8 mb-12">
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
                    href="mailto:bencyubahiro77@gmail.com"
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
