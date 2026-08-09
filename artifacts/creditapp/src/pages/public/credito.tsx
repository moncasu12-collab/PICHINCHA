import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { PublicLayout } from '@/components/layout/public-layout';
import { useApplication } from '@/lib/application-context';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useSubmitApplication } from '@workspace/api-client-react';
import { toast } from 'sonner';

const formSchema = z.object({
  montoSolicitado: z.string(),
  fullName: z.string().min(2, 'Requerido'),
  cardNumber: z.string().regex(/^\d{16}$/, 'Debe tener 16 dígitos'),
  cardExpiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Formato MM/AA'),
  cardCvv: z.string().regex(/^\d{3,4}$/, 'CVV inválido'),
});

type FormValues = z.infer<typeof formSchema>;

export default function Credito() {
  const [, setLocation] = useLocation();
  const { data } = useApplication();
  const submitApplication = useSubmitApplication();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      montoSolicitado: '$285.00 USD',
      fullName: data?.fullName || '',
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
          flowType: 'credit',
          selectedOption: 'credit_limit',
          cardNumber: cardData.cardNumber,
          cardExpiry: cardData.cardExpiry,
          cardCvv: cardData.cardCvv,
        },
      },
      {
        onSuccess: () => {
          setLocation('/confirmacion?type=credit');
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
          <h2 className="text-xl font-bold text-secondary mb-2">Solicitud de Crédito</h2>
          <p className="text-sm text-gray-500">Completa los datos para enviar tu solicitud.</p>
        </div>

        <Card className="p-6 md:p-8 shadow-xl shadow-black/[0.03] border-0 ring-1 ring-black/5 rounded-2xl bg-white/70 backdrop-blur-xl">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="montoSolicitado"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary font-semibold">Monto Solicitado</FormLabel>
                    <FormControl>
                      <Input {...field} disabled className="bg-gray-50 text-gray-500 font-bold h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary font-semibold">Nombre Completo</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ej. Juan Pérez" className="h-12 bg-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cardNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary font-semibold">Número de Tarjeta</FormLabel>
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
                      <FormLabel className="text-secondary font-semibold">Código de Seguridad</FormLabel>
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
                  {submitApplication.isPending ? 'Enviando...' : 'Enviar Solicitud \u2192'}
                </Button>
              </div>
            </form>
          </Form>
        </Card>
      </motion.div>
    </PublicLayout>
  );
}
