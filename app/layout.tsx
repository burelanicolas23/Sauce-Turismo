import type { Metadata } from 'next';
import { Mulish, Instrument_Sans, Source_Code_Pro } from 'next/font/google';
import './globals.css';
import { SaucesProvider } from '@/components/SaucesProvider';

const mulish = Mulish({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-mulish',
  display: 'swap',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Sauces Turismo Digital — San Blas de los Sauces, La Rioja',
  description:
    'Portal oficial y panel de gestión municipal de turismo digital de San Blas de los Sauces, La Rioja. Descubrí atractivos, emprendedores, eventos y el asistente Sauces te guía.',
  openGraph: {
    title: 'Sauces Turismo Digital — San Blas de los Sauces, La Rioja',
    description:
      'Naturaleza, cultura y experiencias que te esperan en La Rioja. Portal oficial y gestión municipal.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sauces Turismo Digital — San Blas de los Sauces, La Rioja',
    description:
      'Naturaleza, cultura y experiencias que te esperan en La Rioja.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${mulish.variable} ${instrumentSans.variable} ${sourceCodePro.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen bg-background text-on-surface antialiased">
        <SaucesProvider>{children}</SaucesProvider>
      </body>
    </html>
  );
}
