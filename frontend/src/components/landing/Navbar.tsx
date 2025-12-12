import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Layers } from 'lucide-react';
import DarkMode from '@/utils/darkmode';


export function Navbar() {
  const navigate = useNavigate();

  return (
    <nav className="border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto px-6 sm:px-8 md:px-8 lg:px-12 py-4">
        <div className="flex justify-between items-center">
          <motion.div
            className="flex items-center space-x-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-primary/10 dark:bg-primary/20 p-2 rounded-xl">
              <Layers className="h-6 w-6 text-primary" />
            </div>
            <span className="text-2xl font-bold text-foreground">Credora</span>
          </motion.div>
          <motion.div
            className="flex items-center gap-2 sm:gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <DarkMode />
            <Button variant="ghost" onClick={() => navigate('/login')} className="text-sm sm:text-base px-2 sm:px-4">
              Login
            </Button>
            <Button onClick={() => navigate('/signup')} className="hidden sm:inline-flex rounded-full text-sm sm:text-base px-3 sm:px-6">
              Get Started
            </Button>
          </motion.div>
        </div>
      </div>
    </nav>
  );
}
