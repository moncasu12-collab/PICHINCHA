import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function Evaluando() {
  const [, setLocation] = useLocation();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 4000;
    const interval = 50;
    const steps = duration / interval;
    const increment = 100 / steps;

    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= 100) {
        current = 100;
        clearInterval(timer);
        setTimeout(() => setLocation('/resultado'), 300);
      }
      setProgress(current);
    }, interval);

    return () => clearInterval(timer);
  }, [setLocation]);

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-gray-50 px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm flex flex-col items-center text-center"
      >
        <div className="relative w-24 h-24 flex items-center justify-center mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
          <Loader2 className="w-16 h-16 text-primary animate-spin" />
        </div>
        
        <h2 className="text-2xl font-bold text-secondary mb-3">Evaluando Solicitud</h2>
        <p className="text-gray-500 mb-10">Validando información de la solicitud...</p>

        <div className="w-full space-y-2">
          <div className="flex justify-between text-sm font-semibold text-secondary">
            <span>Progreso</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>
      </motion.div>
    </div>
  );
}
