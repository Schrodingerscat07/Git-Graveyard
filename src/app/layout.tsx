import type { Metadata } from 'next';
import { RepositoryProvider } from '@/components/repository-provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'GitGraveyard | Every repository has its ghosts.',
  description: 'Step through the gates and explore the history of a GitHub repository.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><RepositoryProvider>{children}</RepositoryProvider></body></html>;
}
