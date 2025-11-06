import { Wallet, BarChart3, Brain, CreditCard, Lock, Zap } from 'lucide-react';
import { AnimatedSection } from './AnimatedSection';
import { FeatureCard } from './FeatureCard';

const features = [
  {
    icon: Wallet,
    title: 'Smart Loan Tracking',
    description: 'Track all your loans in one unified dashboard. Monitor amounts, due dates, and repayment status with real-time updates.',
  },
  {
    icon: Brain,
    title: 'AI-Powered Insights',
    description: 'Get intelligent recommendations on lending limits and risk assessment based on borrower behavior and repayment history.',
  },
  {
    icon: CreditCard,
    title: 'Mobile Money Integration',
    description: 'Seamlessly integrate with MTN MoMo for instant payments and automated loan repayment tracking.',
  },
  {
    icon: Lock,
    title: 'Bank-Grade Security',
    description: 'Your financial data is protected with industry-leading encryption and secure authentication protocols.',
  },
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    description: 'Visualize your lending portfolio with beautiful charts, trends, and comprehensive financial reports.',
  },
  {
    icon: Zap,
    title: 'Instant Notifications',
    description: 'Get real-time alerts for due dates, payments received, and important loan status changes.',
  },
];

export function FeaturesSection() {
  return (
    <section className="py-20 md:py-32 bg-primary/5 dark:bg-primary/5">
      <div className="container mx-auto px-6 md:px-8 lg:px-12">
        <AnimatedSection className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">
            What Makes Us Stand Out
            <br />
            <span className="text-primary">in Financial Innovation</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto">
            Discover advanced solutions that simplify your financial journey and drive success
          </p>
        </AnimatedSection>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              delay={index * 0.1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
