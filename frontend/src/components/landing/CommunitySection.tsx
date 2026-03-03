import { motion } from 'framer-motion';
import { AnimatedSection } from './AnimatedSection';
import { Sparkles, MessageCircle, HeartHandshake } from 'lucide-react';

const earlyPerks = [
  {
    icon: Sparkles,
    title: 'Free While We Grow',
    description:
      'Credora is completely free for early adopters. Lock in zero cost while we keep building and improving together.',
    gradient: 'from-primary/15 to-primary/5',
    iconColor: 'text-primary',
  },
  {
    icon: MessageCircle,
    title: 'Shape the Product',
    description:
      'Your feedback directly influences what we build next. As an early user in Rwanda, your voice matters most to us.',
    gradient: 'from-violet-500/15 to-violet-500/5',
    iconColor: 'text-violet-500',
  },
  {
    icon: HeartHandshake,
    title: 'Direct Support',
    description:
      'Get direct access to the founding team — no bots, no ticket queues. Real people who care about your success.',
    gradient: 'from-emerald-500/15 to-emerald-500/5',
    iconColor: 'text-emerald-500',
  },
];

export function CommunitySection() {
  return (
    <section id="community" className="py-20 md:py-28">
      <div className="container mx-auto px-5 sm:px-8 md:px-10 lg:px-16 xl:px-20">

        <AnimatedSection className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider mb-5">
            Early Access
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-4 tracking-tight">
            Be Part of{' '}
            <span className="text-primary">Something Growing</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Credora is a young product built for Rwanda's lending community. We're growing,
            and early users get a front-row seat to shape what it becomes.
          </p>
        </AnimatedSection>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {earlyPerks.map((perk, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1, ease: 'easeOut' }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group h-full"
            >
              <div className="relative h-full bg-card/70 dark:bg-card/50 backdrop-blur-sm border border-border/60 hover:border-primary/30 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-primary/8">
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="p-7 sm:p-8 flex flex-col gap-5">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${perk.gradient} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <perk.icon className={`h-6 w-6 ${perk.iconColor}`} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold group-hover:text-primary transition-colors">
                      {perk.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {perk.description}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <AnimatedSection delay={0.3}>
          <div className="mt-10 text-center">
            <p className="text-sm text-muted-foreground">
              We're a small team building this for{' '}
              <span className="font-medium text-foreground">Rwandan lenders</span>.
              {' '}Every signup helps us grow — thank you for being here early.
            </p>
          </div>
        </AnimatedSection>

      </div>
    </section>
  );
}
