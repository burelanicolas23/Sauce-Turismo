import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PublicHeader } from '@/components/PublicHeader';
import { PublicFooter } from '@/components/PublicFooter';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-headline text-3xl font-bold text-on-surface">Página no encontrada</h1>
        <p className="text-on-surface-variant">La sección que buscás no existe o fue movida en Sauces Turismo Digital.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}
