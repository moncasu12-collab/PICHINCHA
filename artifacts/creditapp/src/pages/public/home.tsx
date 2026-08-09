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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const formSchema = z.object({
  fullName: z.string().min(2, 'Ingresa tu nombre completo'),
  cedula: z.string().min(10, 'La cédula debe tener al menos 10 dígitos').max(15, 'La cédula es muy larga'),
  phone: z.string().min(9, 'Número de celular inválido'),
  email: z.string().email('Correo electrónico inválido'),
  actividadLaboral: z.string().min(1, 'Selecciona una actividad'),
  montoSolicitado: z.coerce.number().min(10, 'El monto debe ser mayor a $10'),
  plazo: z.string().min(1, 'Selecciona un plazo'),
  ingresoMensual: z.coerce.number().min(1, 'Ingresa tus ingresos mensuales'),
});

type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const [, setLocation] = useLocation();
  const { setApplicationData } = useApplication();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      cedula: '',
      phone: '',
      email: '',
      actividadLaboral: '',
      montoSolicitado: undefined,
      plazo: '',
      ingresoMensual: undefined,
    },
  });

  const onSubmit = (data: FormValues) => {
    setApplicationData(data);
    setLocation('/evaluando');
  };

  return (
    <PublicLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="p-6 md:p-8 shadow-xl shadow-black/[0.03] border-0 ring-1 ring-black/5 rounded-2xl bg-white/70 backdrop-blur-xl">
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold text-secondary mb-2">Solicitud de Crédito Personal/Empresa</h2>
            <p className="text-sm text-gray-500">Completa los datos para realizar la evaluación.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary font-semibold">NOMBRES Y APELLIDOS</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej. Juan Pérez" {...field} className="h-12 bg-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cedula"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary font-semibold">CÉDULA DE IDENTIDAD</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej. 1712345678" {...field} className="h-12 bg-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-secondary font-semibold">CELULAR / WHATSAPP</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej. 0991234567" {...field} className="h-12 bg-white" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-secondary font-semibold">CORREO ELECTRÓNICO</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="correo@ejemplo.com" {...field} className="h-12 bg-white" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="actividadLaboral"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary font-semibold">ACTIVIDAD LABORAL</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-12 bg-white">
                          <SelectValue placeholder="Seleccione..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Empleado Bajo Dependencia">Empleado Bajo Dependencia</SelectItem>
                        <SelectItem value="Independiente / Profesional">Independiente / Profesional</SelectItem>
                        <SelectItem value="Jubilado">Jubilado</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="montoSolicitado"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-secondary font-semibold">MONTO A SOLICITAR ($ USD)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Monto a solicitar" {...field} className="h-12 bg-white" value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="plazo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-secondary font-semibold">PLAZO</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 bg-white">
                            <SelectValue placeholder="Meses..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="3 meses">3 meses</SelectItem>
                          <SelectItem value="6 meses">6 meses</SelectItem>
                          <SelectItem value="12 meses">12 meses</SelectItem>
                          <SelectItem value="18 meses">18 meses</SelectItem>
                          <SelectItem value="24 meses">24 meses</SelectItem>
                          <SelectItem value="36 meses">36 meses</SelectItem>
                          <SelectItem value="48 meses">48 meses</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="ingresoMensual"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary font-semibold">INGRESO MENSUAL ($ USD)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="$ 600" {...field} className="h-12 bg-white" value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4">
                <Button type="submit" className="w-full h-14 text-base font-bold shadow-lg shadow-primary/20 rounded-xl" size="lg">
                  Continuar Solicitud &rarr;
                </Button>
              </div>
            </form>
          </Form>
        </Card>
      </motion.div>
    </PublicLayout>
  );
}
