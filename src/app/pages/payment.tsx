import { useEffect } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/layout/container';
import { useAccount, useCart } from '@/hooks/use-marketplace';

export function PaymentPage() {
  const account = useAccount();
  const cart = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (account.isSuccess && !account.data) {
      void navigate({ to: '/entrar', search: { retorno: '/pagamento' }, replace: true });
      return;
    }
    if (account.data && cart.isSuccess && !cart.data?.length) {
      void navigate({ to: '/carrinho', replace: true });
    }
  }, [account.data, account.isSuccess, cart.data, cart.isSuccess, navigate]);

  if (!account.data) return null;

  return (
    <Container className="grid max-w-2xl gap-5 py-12 sm:py-16">
      <div className="grid gap-2">
        <p className="text-caption-12-regular-16 text-copy-secondary">Pedido de {account.data.account.name}</p>
        <h1 className="text-heading-28-bold">Pagamento</h1>
      </div>
      <p className="text-body-14-regular-22 text-copy-secondary">
        O carrinho está pronto. A seleção da carteira e a confirmação do pedido serão adicionadas na próxima etapa; seus itens continuam salvos.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild><Link to="/carrinho">Voltar ao carrinho</Link></Button>
        <Button asChild variant="outline"><Link to="/" hash="catalogo">Continuar explorando</Link></Button>
      </div>
    </Container>
  );
}
