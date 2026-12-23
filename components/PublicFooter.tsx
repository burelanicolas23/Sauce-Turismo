import Link from 'next/link';
import { MapPin, Phone, Clock } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="bg-inverse-surface text-inverse-on-surface border-t border-outline/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-3">
            <h2 className="font-headline text-xl font-bold text-white">Sauces Turismo Digital</h2>
            <p className="text-sm text-inverse-on-surface/80 max-w-sm leading-relaxed">
              Portal oficial de la Municipalidad de San Blas de los Sauces, La Rioja. Información demostrativa sujeta a confirmación local.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-headline text-sm font-semibold text-white">Contacto municipal (Demo)</h3>
            <ul className="space-y-2.5 text-sm text-inverse-on-surface/80">
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#B2CEAA] shrink-0" />
                <span>Ruta Nacional 40 · San Blas de los Sauces, La Rioja</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B2CEAA] shrink-0" />
                <span className="tabular-nums">(0380) 400-0000 · Oficina de Turismo</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#B2CEAA] shrink-0" />
                <span>Atención diaria · Horarios ilustrativos</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-headline text-sm font-semibold text-white">Accesos rápidos</h3>
            <ul className="space-y-2 text-sm text-inverse-on-surface/80">
              <li>
                <Link href="/#atractivos" className="hover:text-white transition-colors">
                  Atractivos turísticos
                </Link>
              </li>
              <li>
                <Link href="/emprendedores" className="hover:text-white transition-colors">
                  Emprendedores y servicios
                </Link>
              </li>
              <li>
                <Link href="/asistente" className="hover:text-white transition-colors">
                  Asistente Sauces te guía
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Ingresar al Panel Municipal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-inverse-on-surface/65">
          <span>Municipalidad de San Blas de los Sauces · La Rioja, Argentina</span>
          <span>Contenido demostrativo · Sauces Turismo Digital</span>
        </div>
      </div>
    </footer>
  );
}
