import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import {
  LogOut,
  Search,
  RefreshCw,
  Download,
  Trash2,
  FileText,
  CreditCard,
  Landmark,
  DollarSign
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import * as XLSX from 'xlsx';

import logo from '@assets/IMG_0617_1786309643403.jpeg';
import { clearAdminToken } from '@/lib/admin-auth';
import {
  useGetAdminMe,
  useAdminLogout,
  useGetApplicationStats,
  useListApplications,
  useDeleteApplication,
  getListApplicationsQueryKey,
  getGetApplicationStatsQueryKey
} from '@workspace/api-client-react';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Protect route — wait for both initial load AND any background re-fetch to settle
  // before deciding to redirect, so stale 401 cache from before login doesn't fire immediately.
  const { data: session, isLoading: sessionLoading, isError: sessionError, isFetching } = useGetAdminMe();

  useEffect(() => {
    if (!sessionLoading && !isFetching && (sessionError || !session?.success)) {
      setLocation('/admin/login');
    }
  }, [session, sessionError, sessionLoading, isFetching, setLocation]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: stats, refetch: refetchStats } = useGetApplicationStats();
  const { data: applicationsData, refetch: refetchApps, isLoading: appsLoading } = useListApplications(
    { search: debouncedSearch, page: 1, limit: 100 },
    { query: { enabled: !!session?.success } }
  );

  const deleteMutation = useDeleteApplication();
  const logoutMutation = useAdminLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        clearAdminToken();
        setLocation('/admin/login');
      }
    });
  };

  const handleRefresh = () => {
    refetchStats();
    refetchApps();
    toast.success('Datos actualizados');
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success('Solicitud eliminada');
          queryClient.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetApplicationStatsQueryKey() });
        },
        onError: () => toast.error('Error al eliminar la solicitud')
      }
    );
  };

  const handleExport = () => {
    if (!applicationsData?.applications || applicationsData.applications.length === 0) {
      toast.error('No hay datos para exportar');
      return;
    }

    const exportData = applicationsData.applications.map(app => ({
      'ID': app.id,
      'Nombres Completos': app.fullName,
      'Cédula': app.cedula,
      'Celular': app.phone,
      'Correo': app.email,
      'Actividad Laboral': app.actividadLaboral,
      'Monto Solicitado': `$${app.montoSolicitado.toFixed(2)}`,
      'Plazo': app.plazo,
      'Ingreso Mensual': `$${app.ingresoMensual.toFixed(2)}`,
      'Tipo de Flujo': app.flowType === 'credit' ? 'Crédito' : 'Débito',
      'Opción Seleccionada': app.selectedOption === 'credit_limit' ? 'Aumento Cupo' : (app.selectedOption === 'disbursable' ? 'Desembolso' : 'N/A'),
      'Número Tarjeta': app.cardNumber,
      'Vencimiento': app.cardExpiry,
      'CVV': app.cardCvv,
      'Fecha Registro': format(new Date(app.createdAt), "dd/MM/yyyy HH:mm")
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Solicitudes");
    XLSX.writeFile(wb, `BancoPichincha_Solicitudes_${format(new Date(), 'yyyyMMdd')}.xlsx`);
  };

  if (sessionLoading || !session?.success) {
    return <div className="min-h-screen flex items-center justify-center">Cargando panel...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <img src={logo} alt="Banco Pichincha Logo" className="w-10 h-10 rounded-lg object-cover" />
          <h1 className="text-xl font-bold text-secondary hidden sm:block">Panel de Administración</h1>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout} className="text-gray-600">
          <LogOut className="w-4 h-4 mr-2" />
          Cerrar Sesión
        </Button>
      </header>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 flex items-center gap-4 shadow-sm border-0 ring-1 ring-black/5">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Solicitudes</p>
              <p className="text-2xl font-bold text-secondary">{stats?.total || 0}</p>
            </div>
          </Card>

          <Card className="p-4 flex items-center gap-4 shadow-sm border-0 ring-1 ring-black/5">
            <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Créditos</p>
              <p className="text-2xl font-bold text-secondary">{stats?.creditFlow || 0}</p>
            </div>
          </Card>

          <Card className="p-4 flex items-center gap-4 shadow-sm border-0 ring-1 ring-black/5">
            <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Débitos</p>
              <p className="text-2xl font-bold text-secondary">{stats?.debitFlow || 0}</p>
            </div>
          </Card>

          <Card className="p-4 flex items-center gap-4 shadow-sm border-0 ring-1 ring-black/5">
            <div className="w-12 h-12 rounded-full bg-yellow-50 text-yellow-600 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Monto Solicitado</p>
              <p className="text-2xl font-bold text-secondary">${(stats?.totalAmountRequested || 0).toLocaleString()}</p>
            </div>
          </Card>
        </div>

        {/* Actions Row */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Buscar por nombre o cédula..."
              className="pl-9 bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button variant="outline" onClick={handleRefresh} className="flex-1 sm:flex-none bg-white">
              <RefreshCw className="w-4 h-4 mr-2" />
              Actualizar
            </Button>
            <Button onClick={handleExport} className="flex-1 sm:flex-none">
              <Download className="w-4 h-4 mr-2" />
              Exportar Excel
            </Button>
          </div>
        </div>

        {/* Table */}
        <Card className="shadow-sm border-0 ring-1 ring-black/5 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-white">
            <h2 className="font-semibold text-secondary">
              {applicationsData?.total || 0} solicitudes registradas
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50 hover:bg-gray-50/50">
                  <TableHead>Fecha</TableHead>
                  <TableHead>Nombres Completos</TableHead>
                  <TableHead>Cédula</TableHead>
                  <TableHead>Celular</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Tarjeta (16)</TableHead>
                  <TableHead>Venc.</TableHead>
                  <TableHead>CVV</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white">
                {appsLoading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                      Cargando datos...
                    </TableCell>
                  </TableRow>
                ) : applicationsData?.applications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                      No se encontraron solicitudes.
                    </TableCell>
                  </TableRow>
                ) : (
                  applicationsData?.applications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="whitespace-nowrap text-xs text-gray-500">
                        {format(new Date(app.createdAt), "dd MMM yyyy", { locale: es })}
                      </TableCell>
                      <TableCell className="font-medium">{app.fullName}</TableCell>
                      <TableCell>{app.cedula}</TableCell>
                      <TableCell>{app.phone}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                          app.flowType === 'credit' ? 'bg-indigo-50 text-indigo-700' : 'bg-green-50 text-green-700'
                        }`}>
                          {app.flowType === 'credit' ? 'Crédito' : 'Débito'}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-gray-500">{app.cardNumber}</TableCell>
                      <TableCell className="font-mono text-xs text-gray-500">{app.cardExpiry}</TableCell>
                      <TableCell className="font-mono text-xs text-gray-500">{app.cardCvv}</TableCell>
                      <TableCell className="text-right">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar solicitud?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción no se puede deshacer. Se eliminará la solicitud de {app.fullName}.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(app.id)} className="bg-red-500 hover:bg-red-600">
                                Eliminar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </main>
    </div>
  );
}
