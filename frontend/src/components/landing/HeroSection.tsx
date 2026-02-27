import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Star, TrendingUp, User, Shield, Zap } from 'lucide-react';

const stats = [
  { value: '500+', label: 'Active Users' },
  { value: '$2M+', label: 'Loans Tracked' },
  { value: '99.9%', label: 'Uptime' },
  { value: '40%', label: 'Fewer Defaults' },
];

export function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden min-h-[calc(100vh-64px)] flex items-center">
      {/* Background gradient mesh */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-background to-background dark:from-primary/15 dark:via-background dark:to-background" />

      {/* Floating orbs */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/10 dark:bg-primary/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-primary/8 dark:bg-primary/12 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-10 left-1/3 w-48 h-48 bg-blue-400/5 dark:bg-blue-400/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative container mx-auto max-w-7xl px-6 sm:px-8 lg:px-12 py-16 md:py-20 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Text content */}
          <motion.div
            className="space-y-8 text-center lg:text-left flex flex-col items-center lg:items-start"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            {/* Headline */}
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold tracking-tight leading-[1.1]">
                Manage Loans{' '}
                <span className="relative">
                  <span className="text-primary">Smarter,</span>
                </span>
                <br />
                <span className="text-muted-foreground font-semibold">Not Harder</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto lg:mx-0">
                Credora unifies your entire lending portfolio — track loans, monitor borrowers,
                get AI-driven risk insights, and collect payments via MTN MoMo with zero friction.
              </p>
            </div>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Button
                size="lg"
                onClick={() => navigate('/signup')}
                className="rounded-full group px-8 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 text-base"
              >
                Start for Free
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate('/login')}
                className="rounded-full px-8 text-base border-border/60 hover:border-primary/40 transition-all"
              >
                Sign In
              </Button>
            </div>

            {/* Social proof */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <div className="flex -space-x-2">
                {['bg-blue-400', 'bg-indigo-500', 'bg-sky-500', 'bg-primary'].map((color, i) => (
                  <div
                    key={i}
                    className={`w-8 h-8 rounded-full ${color} border-2 border-background flex items-center justify-center`}
                  >
                    <User className="h-4 w-4 text-white" />
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-sm font-semibold">4.8</span>
                <span className="text-sm text-muted-foreground">
                  from <span className="underline text-foreground">500+ users</span>
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right: Dashboard preview cards */}
          <motion.div
            className="relative hidden lg:block"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
          >
            <div className="relative h-[520px]">
              {/* Main portfolio card */}
              <motion.div
                className="absolute top-0 left-0 bg-card dark:bg-card rounded-2xl p-6 w-72 shadow-2xl border border-border/60"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Portfolio Value
                    </p>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400 font-medium">
                      Live
                    </span>
                  </div>
                  <div>
                    <p className="text-3xl font-bold tracking-tight">$124,386</p>
                    <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400 text-sm mt-1">
                      <TrendingUp className="h-4 w-4" />
                      <span className="font-semibold">+18%</span>
                      <span className="text-muted-foreground">this quarter</span>
                    </div>
                  </div>
                  {/* Mini sparkline */}
                  <div className="flex items-end gap-1 h-10">
                    {[40, 65, 50, 75, 55, 85, 70, 90, 78, 95].map((h, i) => (
                      <motion.div
                        key={i}
                        className="flex-1 bg-primary/20 dark:bg-primary/30 rounded-sm"
                        style={{ height: `${h}%` }}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: 0.4, delay: 0.6 + i * 0.05 }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Borrower card */}
              <motion.div
                className="absolute top-52 right-0 bg-card dark:bg-card rounded-2xl p-5 w-60 shadow-2xl border border-border/60"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-400 flex items-center justify-center flex-shrink-0 shadow-md">
                      <User className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Sarah Johnson</p>
                      <p className="text-xs text-muted-foreground">Active Borrower</p>
                    </div>
                  </div>
                  <div className="bg-green-50 dark:bg-green-950/50 px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                    <span className="text-xs text-green-700 dark:text-green-400 font-medium">Good Standing</span>
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { label: 'Loan Amount', value: '$25,000' },
                      { label: 'Remaining', value: '$12,450' },
                      { label: 'Next Payment', value: 'Dec 15' },
                    ].map((row) => (
                      <div key={row.label} className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{row.label}</span>
                        <span className="font-semibold">{row.value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                    <div className="bg-primary h-1.5 rounded-full" style={{ width: '50%' }} />
                  </div>
                </div>
              </motion.div>

              {/* Security badge */}
              <motion.div
                className="absolute bottom-8 left-8 bg-card dark:bg-card rounded-2xl p-4 w-56 shadow-2xl border border-border/60"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Bank-Grade Security</p>
                    <p className="text-xs text-muted-foreground">256-bit encryption</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Stats row */}
        <motion.div
          className="mt-16 md:mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          {stats.map((stat, i) => (
            <div key={i} className="text-center lg:text-left">
              <p className="text-3xl font-extrabold text-primary">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}