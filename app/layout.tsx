import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'CODEFORM — She Is Only Numbers', description: 'A realistic-as-possible 3D character built entirely from code and numbers. No 3D model file.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
