import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Star, TrendingUp, User } from 'lucide-react';

export function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="bg-gradient-to-b from-primary/5 to-background dark:from-primary/10 dark:to-background px-4 sm:px-6 md:px-8 lg:px-12 py-8 md:py-12 lg:py-16">
      <div className="container mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-8 md:gap-12">
          <motion.div
            className="space-y-6 self-start text-center lg:text-left flex flex-col items-center lg:items-start" 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="space-y-6">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold lg:leading-[1.2]">
                Manage your loans efficiently{' '}
                <span className="text-muted-foreground">with powerful tracking</span>
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto lg:mx-0">
                Credora helps lenders and borrowers manage loans with intuitive tools and features that make tracking payments and managing portfolios effortless.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 w-full sm:w-auto justify-center lg:justify-start">
              <Button
                size="lg"
                onClick={() => navigate('/signup')}
                className="rounded-full group px-6 md:px-8 w-full sm:w-auto"
              >
                Get Started Now
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>

            {/* Rating Section */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 sm:h-5 sm:w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span className="font-semibold text-sm sm:text-base">4.8</span>
              <span className="text-muted-foreground text-sm sm:text-base">from <span className="underline">500+ reviews</span></span>
            </div>
          </motion.div>

          <motion.div
            className="relative hidden lg:block mt-8 lg:mt-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative h-[400px] lg:h-[450px] xl:h-[500px]">
              <motion.div
                className="absolute top-0 left-0 bg-white dark:bg-gray-800 rounded-2xl p-4 lg:p-6 w-52 lg:w-64"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <div className="space-y-3 lg:space-y-4">
                  <div className="flex items-center justify-center">
                    <div className="relative w-24 h-24 lg:w-32 lg:h-32">
                      <svg className="transform -rotate-90" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="50" fill="none" stroke="#e5e7eb" strokeWidth="12" />
                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="12"
                          strokeDasharray="314"
                          strokeDashoffset="94"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs lg:text-sm text-muted-foreground">Total Portfolio Value</p>
                    <p className="text-xl lg:text-2xl font-bold">$124,386.00</p>
                    <div className="flex items-center justify-center gap-1 text-green-500 text-xs lg:text-sm mt-1">
                      <TrendingUp className="h-3 w-3 lg:h-4 lg:w-4" />
                      <span>18%</span>
                      <span className="text-muted-foreground">this quarter</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Borrower Card */}
              <motion.div
                className="absolute top-48 right-0 bg-white dark:bg-gray-800 rounded-2xl  p-4 lg:p-6 w-48 lg:w-56"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <div className="space-y-3 lg:space-y-4">
                  <div className="flex items-center gap-2 lg:gap-3">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                      <User className="h-5 w-5 lg:h-6 lg:w-6 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm lg:text-base truncate">Sarah Johnson</p>
                      <p className="text-xs text-muted-foreground">Active Borrower</p>
                    </div>
                  </div>
                  <div className="bg-green-50 dark:bg-green-950 px-2 lg:px-3 py-1 rounded-full inline-block">
                    <span className="text-xs text-green-600 dark:text-green-400 font-medium">Good Standing</span>
                  </div>
                  <div className="space-y-1.5 lg:space-y-2">
                    <div className="flex items-center justify-between text-xs lg:text-sm">
                      <span className="text-muted-foreground">Loan Amount:</span>
                      <span className="font-semibold">$25,000</span>
                    </div>
                    <div className="flex items-center justify-between text-xs lg:text-sm">
                      <span className="text-muted-foreground">Remaining:</span>
                      <span className="font-semibold">$12,450</span>
                    </div>
                    <div className="flex items-center justify-between text-xs lg:text-sm">
                      <span className="text-muted-foreground">Next Payment:</span>
                      <span className="font-semibold">Dec 15</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 text-xs py-1">Details</Button>
                    <Button size="sm" className="flex-1 text-xs py-1">Contact</Button>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}