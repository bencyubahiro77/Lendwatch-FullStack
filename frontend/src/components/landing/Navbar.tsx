import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Layers, Menu, X } from 'lucide-react';
import DarkMode from '@/utils/darkmode';
import { navLinks } from './stats';

export function Navbar() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll and handle Escape key when menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobileOpen(false); };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [mobileOpen]);

  const close = () => setMobileOpen(false);

  return (
    <>
      <nav
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-background/90 backdrop-blur-xl border-b border-border/50 shadow-sm'
            : 'bg-transparent'
        }`}
      >
        <div className="container mx-auto px-5 sm:px-8 lg:px-16 xl:px-20 py-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <motion.a
              href="#"
              className="flex items-center space-x-2.5 group"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/30 group-hover:shadow-primary/50 transition-shadow">
                <Layers className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">Credora</span>
            </motion.a>

            {/* Desktop nav links */}
            <motion.div
              className="hidden md:flex items-center gap-1"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/60 transition-all duration-200"
                >
                  {link.label}
                </a>
              ))}
            </motion.div>

            {/* Desktop actions */}
            <motion.div
              className="hidden md:flex items-center gap-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <DarkMode />
              <Button variant="ghost" onClick={() => navigate('/login')} className="text-sm font-medium">
                Sign In
              </Button>
              <Button
                onClick={() => navigate('/signup')}
                className="rounded-full text-sm px-5 shadow-md shadow-primary/20 hover:shadow-primary/40 transition-shadow"
              >
                Get Started
              </Button>
            </motion.div>

            {/* Mobile hamburger */}
            <div className="flex md:hidden items-center gap-2">
              <DarkMode />
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Full-screen mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[999] bg-background flex flex-col md:hidden"
          >
            {/* Top bar */}
            <div className="flex items-center justify-between px-5 sm:px-8 py-4 border-b border-border/40">
              <div className="flex items-center gap-2.5">
                <div className="bg-primary p-2 rounded-xl">
                  <Layers className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight">Credora</span>
              </div>
              <div className="flex items-center gap-2">
                <DarkMode />
                <button
                  onClick={close}
                  className="p-2 rounded-lg hover:bg-muted transition-colors"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Nav links — top aligned, staggered in */}
            <div className="flex-1 flex flex-col justify-start pt-6 px-5 sm:px-8">
              {navLinks.map((link, i) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: 0.05 + i * 0.06 }}
                  onClick={close}
                  className="block py-5 text-2xl font-semibold text-foreground border-b border-border/40 last:border-0 hover:text-primary transition-colors"
                >
                  {link.label}
                </motion.a>
              ))}
            </div>

            {/* Bottom CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.05 + navLinks.length * 0.06 }}
              className="px-5 sm:px-8 pb-10 pt-6 space-y-3"
            >
              <Button
                variant="outline"
                className="w-full h-12 rounded-full text-base font-semibold"
                onClick={() => { close(); navigate('/login'); }}
              >
                Sign In
              </Button>
              <Button
                className="w-full h-12 rounded-full text-base font-semibold shadow-md shadow-primary/20"
                onClick={() => { close(); navigate('/signup'); }}
              >
                Get Started
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
