import { useLocation, useSearch } from 'wouter';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApplication } from '@/lib/application-context';

export default function Confirmacion() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const type = new URLSearchParams(search).get('type');
  const { clearApplicationData } = useApplication();

  const handleFinish = () => {
    clearApplicationData();
    setLocation('/');
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-gray-50 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm flex flex-col items-center text-center bg-white p-8 rounded-3xl shadow-xl shadow-black/[0.03] border border-gray-100"
      >
        <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mb-6 shadow-lg shadow-primary/20">
          <Check className="w-10 h-10 text-white" strokeWidth={3} />
        </div>
        
        <div className="text-[10px] font-bold tracking-widest text-primary/80 uppercase mb-2">
          SOLICITUD RECIBIDA
        </div>
        
        <h2 className="text-2xl font-bold text-secondary mb-4">¡Gracias por llenar la solicitud!</h2>
        
        <p className="text-gray-500 mb-6 text-sm leading-relaxed">
          {type === 'credit' 
            ? "Tu solicitud de crédito ha sido recibida correctamente. La evaluación podrá tardar hasta 72 horas."
            : "Tu solicitud ha sido recibida correctamente. Recibirás información sobre el resultado de tu solicitud una vez finalizado el proceso de evaluación."}
        </p>

        <div className="bg-gray-50 w-full py-3 rounded-lg border border-gray-100 mb-8 font-semibold text-secondary">
          Monto solicitado: $285.00 USD
        </div>

        <Button onClick={handleFinish} className="w-full h-14 text-base font-bold rounded-xl" size="lg">
          Volver al inicio
        </Button>
      </motion.div>
    </div>
  );
}
