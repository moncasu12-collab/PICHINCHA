import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, CreditCard, Landmark } from 'lucide-react';
import { PublicLayout } from '@/components/layout/public-layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Option = 'credit' | 'debit' | null;

export default function Resultado() {
  const [, setLocation] = useLocation();
  const [selectedOption, setSelectedOption] = useState<Option>(null);

  const handleContinue = () => {
    if (selectedOption === 'credit') setLocation('/credito');
    if (selectedOption === 'debit') setLocation('/debito');
  };

  return (
    <PublicLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full"
      >
        <Card className="p-6 shadow-xl shadow-black/[0.03] border-0 ring-1 ring-black/5 rounded-2xl bg-white overflow-hidden relative">
          
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
              <Check className="w-8 h-8 text-white" strokeWidth={3} />
            </div>
            <div className="text-[10px] font-bold tracking-widest text-primary/80 uppercase mb-2">
              Resultado de Evaluación
            </div>
            <h2 className="text-2xl font-bold text-secondary mb-3">¡Solicitud evaluada!</h2>
            <div className="bg-green-50 text-green-700 font-bold px-4 py-2 rounded-lg border border-green-100">
              Monto evaluado: $285.00 USD
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Selecciona una alternativa:
            </h3>

            <button
              type="button"
              onClick={() => setSelectedOption('credit')}
              className={cn(
                "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-start gap-4 cursor-pointer",
                selectedOption === 'credit' 
                  ? "border-primary bg-yellow-50/50 shadow-sm" 
                  : "border-gray-100 hover:border-gray-200 hover:bg-gray-50 bg-white"
              )}
            >
              <div className={cn("p-2 rounded-lg", selectedOption === 'credit' ? "bg-primary text-secondary" : "bg-gray-100 text-gray-500")}>
                <CreditCard className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className={cn("font-bold mb-1", selectedOption === 'credit' ? "text-secondary" : "text-gray-700")}>
                  Aumento de Cupo de Tarjeta de Crédito
                </h4>
                <p className="text-sm text-gray-500 leading-tight">
                  Incrementa tu cupo disponible en tu tarjeta
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedOption('debit')}
              className={cn(
                "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-start gap-4 cursor-pointer",
                selectedOption === 'debit' 
                  ? "border-primary bg-yellow-50/50 shadow-sm" 
                  : "border-gray-100 hover:border-gray-200 hover:bg-gray-50 bg-white"
              )}
            >
              <div className={cn("p-2 rounded-lg", selectedOption === 'debit' ? "bg-primary text-secondary" : "bg-gray-100 text-gray-500")}>
                <Landmark className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className={cn("font-bold mb-1", selectedOption === 'debit' ? "text-secondary" : "text-gray-700")}>
                  Crédito Desembolsable
                </h4>
                <p className="text-sm text-gray-500 leading-tight">
                  Transferencia directa a tu cuenta mediante tarjeta de débito
                </p>
              </div>
            </button>
          </div>

          <div className="min-h-[64px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {selectedOption ? (
                <motion.div
                  key="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="w-full"
                >
                  <Button onClick={handleContinue} className="w-full h-14 text-base font-bold shadow-lg shadow-primary/20 rounded-xl" size="lg">
                    Continuar &rarr;
                  </Button>
                </motion.div>
              ) : (
                <motion.p
                  key="text"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm text-gray-400 text-center"
                >
                  Selecciona una opción para continuar.
                </motion.p>
              )}
            </AnimatePresence>
          </div>

        </Card>
      </motion.div>
    </PublicLayout>
  );
}
