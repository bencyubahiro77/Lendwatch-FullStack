import { Wallet, BarChart3, Brain, CreditCard, Lock, Zap } from 'lucide-react';
import { AnimatedSection } from './AnimatedSection';
import { FeatureCard } from './FeatureCard';

const features = [
  {
    icon: Wallet,
    title: 'Smart Loan Tracking',
    description: 'Track all your loans in one unified dashboard. Monitor amounts, due dates, and repayment status with real-time updates.',
    gradient: 'from-blue-500/15 to-blue-500/5',
  },
  {
    icon: Brain,
    title: 'AI-Powered Insights',
    description: 'Get intelligent recommendations on lending limits and risk assessment based on borrower behavior and repayment history.',
    gradient: 'from-violet-500/15 to-violet-500/5',
  },
  {
    icon: CreditCard,
    title: 'Mobile Money Integration',
    description: 'Seamlessly integrate with MTN MoMo for instant payments and automated loan repayment tracking.',
    gradient: 'from-emerald-500/15 to-emerald-500/5',
  },
  {
    icon: Lock,
    title: 'Bank-Grade Security',
    description: 'Your financial data is protected with industry-leading encryption and secure authentication protocols.',
    gradient: 'from-amber-500/15 to-amber-500/5',
  },
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    description: 'Visualize your lending portfolio with beautiful charts, trends, and comprehensive financial reports.',
    gradient: 'from-sky-500/15 to-sky-500/5',
  },
  {
    icon: Zap,
    title: 'Instant Notifications',
    description: 'Get real-time alerts for due dates, payments received, and important loan status changes.',
    gradient: 'from-rose-500/15 to-rose-500/5',
  },
];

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
