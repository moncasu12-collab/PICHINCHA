import { createContext, useContext, useState, ReactNode } from 'react';

export interface ApplicationData {
  fullName: string;
  cedula: string;
  phone: string;
  email: string;
  actividadLaboral: string;
  montoSolicitado: number;
  plazo: string;
  ingresoMensual: number;
}

interface ApplicationContextType {
  data: ApplicationData | null;
  setApplicationData: (data: ApplicationData) => void;
  clearApplicationData: () => void;
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

export function ApplicationProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ApplicationData | null>(null);

  const setApplicationData = (newData: ApplicationData) => {
    setData(newData);
  };

  const clearApplicationData = () => {
    setData(null);
  };

  return (
    <ApplicationContext.Provider value={{ data, setApplicationData, clearApplicationData }}>
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplication() {
  const context = useContext(ApplicationContext);
  if (context === undefined) {
    throw new Error('useApplication must be used within an ApplicationProvider');
  }
  return context;
}
