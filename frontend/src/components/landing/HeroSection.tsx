import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Wallet, Brain, ArrowRight } from 'lucide-react';

export function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="container mx-auto px-6 md:px-8 lg:px-12 py-12 md:py-16">
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
        <div className="space-y-6 lg:pt-4">
          <motion.h1 
            className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Powering Your{' '}
            <span className="text-primary">Financial Growth</span>{' '}
            with Credora
          </motion.h1>
          
          <motion.p 
            className="text-base md:text-lg text-muted-foreground leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Simplify your loan management by providing intuitive tools and powerful features that make tracking and managing loans effortless, while giving you complete control and transparency.
          </motion.p>
          
          <motion.div 
            className="flex flex-col sm:flex-row gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Button 
              size="lg" 
              onClick={() => navigate('/signup')} 
              className="rounded-full group"
            >
              Get Started
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              onClick={() => navigate('/login')}
              className="rounded-full"
            >
              Learn More
            </Button>
          </motion.div>
        </div>

        {/* Hero Visual - Creative Dashboard Preview */}
        <motion.div 
          className="relative w-full h-[250px] lg:h-[300px]"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {/* Background glow effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent rounded-3xl blur-3xl -z-10" />
          
          {/* Main dashboard card */}
          <motion.div 
            className="relative top-4 w-full bg-card/95 backdrop-blur-xl rounded-2xl border border-border shadow-2xl p-5"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Wallet className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Total Portfolio</div>
                  <div className="text-2xl font-bold text-foreground">$45,231.89</div>
                </div>
              </div>
              <div className="px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                <span className="text-xs font-semibold text-green-600 dark:text-green-400">+12.5%</span>
              </div>
            </div>
            
            {/* Mini chart visualization */}
            <div className="flex items-end gap-1 h-12 mb-3">
              {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 100].map((height, i) => (
                <motion.div
                  key={i}
                  className="flex-1 bg-gradient-to-t from-primary to-primary/50 rounded-sm"
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.05 }}
                />
              ))}
            </div>
            
            {/* Quick stats */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-muted/50 rounded-lg p-2.5">
                <div className="text-xs text-muted-foreground mb-1">Active Loans</div>
                <div className="text-lg font-bold">24</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-2.5">
                <div className="text-xs text-muted-foreground mb-1">Paid Back</div>
                <div className="text-lg font-bold">89%</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-2.5">
                <div className="text-xs text-muted-foreground mb-1">Borrowers</div>
                <div className="text-lg font-bold">156</div>
              </div>
            </div>
          </motion.div>

          {/* Floating AI insights card */}
          <motion.div 
            className="absolute top-44 right-0 lg:-right-4 bg-card/95 backdrop-blur-xl rounded-xl border border-border shadow-xl p-4 w-48"
            animate={{ 
              y: [0, -12, 0],
              rotate: [0, 2, 0]
            }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Brain className="h-4 w-4 text-primary" />
              <span className="text-xs font-semibold">AI Insights</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Risk Score</span>
                <span className="font-semibold text-green-600 dark:text-green-400">Low</span>
              </div>
              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-green-500 to-green-400"
                  initial={{ width: 0 }}
                  animate={{ width: '85%' }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Portfolio health is excellent. Consider increasing lending limits.
              </p>
            </div>
          </motion.div>

          {/* Floating notification bubbles */}
          <motion.div 
            className="absolute top-4 left-4 bg-green-500 rounded-full w-3 h-3 shadow-lg"
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [1, 0.8, 1]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.div 
            className="absolute top-6 left-10 bg-primary rounded-full w-2 h-2 shadow-lg"
            animate={{ 
              scale: [1, 1.3, 1],
              opacity: [1, 0.7, 1]
            }}
            transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
          />
        </motion.div>
      </div>
    </section>
  );
}
