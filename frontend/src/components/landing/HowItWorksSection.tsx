import { motion } from 'framer-motion';
import { AnimatedSection } from './AnimatedSection';
import { UserPlus, LayoutDashboard, BrainCircuit, BadgeCheck } from 'lucide-react';

const steps = [
    {
        icon: UserPlus,
        number: '01',
        title: 'Create Your Account',
        description: 'Sign up in minutes with secure authentication. Set up your lender profile and configure your preferences.',
    },
    {
        icon: LayoutDashboard,
        number: '02',
        title: 'Add Borrowers & Loans',
        description: 'Easily add borrowers and create loan agreements with amounts, schedules, and repayment terms.',
    },
    {
        icon: BrainCircuit,
        number: '03',
        title: 'Get AI Recommendations',
        description: 'Our AI analyzes repayment patterns and risk factors to give you data-driven lending insights.',
    },
    {
        icon: BadgeCheck,
        number: '04',
        title: 'Collect Payments Instantly',
        description: 'Receive payments via MTN MoMo. Track every transaction automatically in real-time.',
    },
];

export function HowItWorksSection() {
    return (
        <section id="how-it-works" className="py-20 md:py-28 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background dark:from-primary/10 pointer-events-none" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-96 bg-primary/5 dark:bg-primary/10 rounded-full blur-3xl pointer-events-none" />

            <div className="container mx-auto px-6 md:px-8 lg:px-12 relative">
                <AnimatedSection className="text-center mb-14">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider mb-5">
                        How It Works
                    </div>
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-4 tracking-tight">
                        Up and Running in{' '}
                        <span className="text-primary">4 Simple Steps</span>
                    </h2>
                    <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
                        Get started quickly and start managing your loans professionally from day one.
                    </p>
                </AnimatedSection>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 relative">
                    {/* Connecting line (desktop only) */}
                    <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent z-0 pointer-events-none" />

                    {steps.map((step, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1, ease: 'easeOut' }}
                            className="relative z-10"
                        >
                            <div className="text-center space-y-4">
                                {/* Icon circle */}
                                <div className="relative mx-auto w-20 h-20 rounded-2xl bg-card dark:bg-card border border-border/60 shadow-lg flex items-center justify-center group">
                                    <div className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shadow-md">
                                        {index + 1}
                                    </div>
                                    <step.icon className="h-8 w-8 text-primary" />
                                </div>

                                <div>
                                    <h3 className="text-base font-bold mb-2">{step.title}</h3>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {step.description}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
