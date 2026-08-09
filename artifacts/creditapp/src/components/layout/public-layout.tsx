import { ReactNode } from 'react';
import { Globe } from 'lucide-react';
import logo from '@assets/IMG_0617_1786309643403.jpeg';
import { Link } from 'wouter';

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center bg-gray-50 pt-6 px-4 pb-12 sm:px-6">
      {/* Header */}
      <div className="w-full max-w-md flex flex-col items-center mb-8">
        <Link href="/" className="mb-4">
          <img src={logo} alt="Banco Pichincha Logo" className="w-16 h-16 rounded-xl shadow-sm object-cover" />
        </Link>
        <h1 className="text-2xl font-bold text-secondary mb-3 tracking-tight">Banco Pichincha</h1>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-gray-200 text-xs font-medium text-gray-600 shadow-sm">
          <Globe className="w-3.5 h-3.5 text-primary" />
          <span>Ecuador</span>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="w-full max-w-md flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}
