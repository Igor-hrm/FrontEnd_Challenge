import type { ReactNode } from 'react';
import { Container } from '@/components/layout/container';

interface PageMessageProps {
  title: string;
  children: ReactNode;
}

export function PageMessage({ title, children }: PageMessageProps) {
  return (
    <Container className="py-12 sm:py-16">
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      <div className="mt-3 max-w-xl text-foreground/75">{children}</div>
    </Container>
  );
}
