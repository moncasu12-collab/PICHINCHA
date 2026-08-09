import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import logo from '@assets/IMG_0617_1786309643403.jpeg';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAdminLogin, getGetAdminMeQueryKey } from '@workspace/api-client-react';
import { storeAdminToken } from '@/lib/admin-auth';
import { toast } from 'sonner';

const loginSchema = z.object({
  username: z.string().min(1, 'Requerido'),
  password: z.string().min(1, 'Requerido'),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const loginMutation = useAdminLogin();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = (data: LoginValues) => {
    loginMutation.mutate(
      { data },
      {
        onSuccess: (data) => {
          // Store the token returned by the server so all future requests
          // include Authorization: Bearer <token> regardless of cookie state.
          const token = (data as { token?: string }).token;
          if (token) storeAdminToken(token);
          // Clear stale 401 cache so dashboard fetches fresh session data
          queryClient.resetQueries({ queryKey: getGetAdminMeQueryKey() });
          setLocation('/admin');
        },
        onError: () => {
          toast.error('Credenciales incorrectas');
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-gray-50 px-4">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src={logo} alt="Banco Pichincha Logo" className="w-16 h-16 rounded-xl shadow-sm object-cover mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-secondary mb-2">Acceso Administrativo</h1>
          <p className="text-sm text-gray-500">Inicia sesión para gestionar las solicitudes.</p>
        </div>

        <Card className="p-6 md:p-8 shadow-xl shadow-black/[0.03] border-0 ring-1 ring-black/5 rounded-2xl bg-white">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary font-semibold">Usuario</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary font-semibold">Contraseña</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} className="h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="w-full h-14 text-base font-bold shadow-lg shadow-primary/20 rounded-xl"
                  size="lg"
                >
                  {loginMutation.isPending ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                </Button>
              </div>
            </form>
          </Form>
        </Card>
      </motion.div>
    </div>
  );
}
