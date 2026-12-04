import { ArrowLeft } from 'lucide-react';
import { useCanGoBack, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type MobileBackFallback = 'catalog' | 'profile';

export function MobilePageHeader({
  title,
  fallbackTo = 'catalog',
  asHeading = true,
  showTitle = true,
  className,
}: {
  title: string;
  fallbackTo?: MobileBackFallback;
  asHeading?: boolean;
  showTitle?: boolean;
  className?: string;
}) {
  const canGoBack = useCanGoBack();
  const navigate = useNavigate();
  const Title = asHeading ? 'h1' : 'span';

  function goBack() {
    if (canGoBack) {
      window.history.back();
      return;
    }

    if (fallbackTo === 'profile') void navigate({ to: '/perfil' });
    else void navigate({ to: '/', search: {}, hash: 'catalogo' });
  }

  return (
    <div className={cn('mb-3 grid h-[35px] grid-cols-[35px_minmax(0,1fr)] items-start gap-[61px]', className)}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Voltar à página anterior"
        onClick={goBack}
        className="size-[35px] rounded-full bg-surface-dark text-primary"
      >
        <ArrowLeft size={20} aria-hidden="true" />
      </Button>
      {showTitle && <Title className="mt-[9px] min-w-0 truncate text-left text-[20px] font-bold leading-4">{title}</Title>}
    </div>
  );
}
