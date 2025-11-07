import { motion } from 'framer-motion';
import { type LucideIcon } from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  delay?: number;
}

export function FeatureCard({ icon: Icon, title, description, delay = 0 }: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      whileHover={{ y: -4, scale: 1.02 }}
    >
      <Card className="h-full border border-transparent hover:border-primary/40 transition-shadow duration-300 shadow-sm hover:shadow-lg bg-card/60 backdrop-blur-md rounded-3xl">
        <CardHeader className="space-y-3 text-center">
          <div className="w-14 h-14 mx-auto rounded-3xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center shadow-inner">
            <Icon className="h-7 w-7 text-primary" />
          </div>
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          <CardDescription className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </CardDescription>
        </CardHeader>
      </Card>
    </motion.div>
  );
}
