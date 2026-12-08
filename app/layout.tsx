import type { Metadata } from 'next';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/roboto';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './globals.css';
import './refinement.css';
import './classroom.css';

export const metadata: Metadata = {
  title: 'Beyond Zero — Sparse Matrix and its Representations Using Arrays',
  description: 'An interactive Data Structures Using C presentation by Rajagiri College of Social Sciences.',
  icons: { icon:'/favicon.svg' },
};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
