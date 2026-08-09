import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Landmark } from 'lucide-react';
import { PublicLayout } from '@/components/layout/public-layout';
import { useApplication } from '@/lib/application-context';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useSubmitApplication } from '@workspace/api-client-react';
import { toast } from 'sonner';

const formSchema = z.object({
  cardNumber: z.string().regex(/^\d{16}$/, 'Debe tener 16 dígitos'),
  cardExpiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Formato MM/AA'),
  cardCvv: z.string().regex(/^\d{3,4}$/, 'CVV inválido'),
});

type FormValues = z.infer<typeof formSchema>;

export default function Debito() {
  const [, setLocation] = useLocation();
  const { data } = useApplication();
  const submitApplication = useSubmitApplication();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
    },
  });

  const onSubmit = (cardData: FormValues) => {
    if (!data) {
      toast.error('Faltan datos de la solicitud inicial');
      setLocation('/');
      return;
    }

    submitApplication.mutate(
      {
        data: {
          fullName: data.fullName,
          cedula: data.cedula,
          phone: data.phone,
          email: data.email,
          actividadLaboral: data.actividadLaboral,
          montoSolicitado: data.montoSolicitado,
          plazo: data.plazo,
          ingresoMensual: data.ingresoMensual,
          flowType: 'debit',
          selectedOption: 'disbursable',
          cardNumber: cardData.cardNumber,
          cardExpiry: cardData.cardExpiry,
          cardCvv: cardData.cardCvv,
        },
      },
      {
        onSuccess: () => {
          setLocation('/confirmacion?type=debit');
        },
        onError: () => {
          toast.error('Ocurrió un error al enviar la solicitud');
        },
      }
    );
  };

  return (
    <PublicLayout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-secondary mb-2">Validación de Tarjeta de Débito</h2>
          <p className="text-sm text-gray-500">Ingresa los datos de tu tarjeta de débito donde se acreditarán de forma inmediata el valor del depósito</p>
        </div>

        <div className="bg-green-50 border border-green-200 p-4 rounded-xl flex items-start gap-3 mb-6 shadow-sm">
          <Landmark className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
          <p className="text-sm text-green-800 leading-snug">
            El depósito será abonado directamente a la cuenta principal enlazada a tu tarjeta de débito en un plazo máximo de 15 minutos tras validar la titularidad.
          </p>
        </div>

        <Card className="p-6 md:p-8 shadow-xl shadow-black/[0.03] border-0 ring-1 ring-black/5 rounded-2xl bg-white/70 backdrop-blur-xl">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              
              <FormField
                control={form.control}
                name="cardNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary font-semibold">Número de Tarjeta de Débito</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        maxLength={16}
                        placeholder="0000 0000 0000 0000"
                        className="h-12 bg-white tracking-widest font-mono"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="cardExpiry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-secondary font-semibold">Vencimiento</FormLabel>
                      <FormControl>
                        <Input
                          value={field.value}
                          name={field.name}
                          ref={field.ref}
                          onBlur={field.onBlur}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const isDeleting = raw.length < (field.value?.length || 0);
                            const digits = raw.replace(/\D/g, '').slice(0, 4);
                            let formatted = digits;
                            if (digits.length >= 3) {
                              formatted = digits.slice(0, 2) + '/' + digits.slice(2);
                            } else if (digits.length === 2 && !isDeleting) {
                              formatted = digits + '/';
                            }
                            field.onChange(formatted);
                          }}
                          maxLength={5}
                          placeholder="MM/AA"
                          className="h-12 bg-white"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cardCvv"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-secondary font-semibold">Código CVV/CVC</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          maxLength={4}
                          placeholder="123"
                          type="password"
                          className="h-12 bg-white"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={submitApplication.isPending}
                  className="w-full h-14 text-base font-bold shadow-lg shadow-primary/20 rounded-xl"
                  size="lg"
                >
                  {submitApplication.isPending ? 'Enviando...' : 'Continuar y recibir Depósito'}
                </Button>
              </div>
            </form>
          </Form>
        </Card>
      </motion.div>
    </PublicLayout>
  );
}
