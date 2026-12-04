import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useAccount, useAccountActions } from '@/hooks/use-marketplace';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/layout/container';

const demoAccounts = [
  { id: 'demo-aurora', name: 'Aurora' },
  { id: 'demo-caio', name: 'Caio' },
] as const;

export function LoginPage() {
  const account = useAccount();
  const { login, logout } = useAccountActions();
  const { retorno } = useSearch({ from: '/entrar' });
  const navigate = useNavigate();

  function selectAccount(accountId: string) {
    login.mutate(accountId, { onSuccess: () => void navigate({ to: retorno }) });
  }

  return (
    <Container className="grid max-w-xl gap-6 py-12 sm:py-16">
      <div><p className="text-caption-12-regular-16 text-copy-secondary">Acesso para testes</p><h1 className="mt-1 text-heading-28-bold">Entrar</h1></div>
      <p className="text-body-14-regular-22 text-copy-secondary">Este protótipo usa contas locais de demonstração. Não insira senhas nem dados pessoais.</p>
      {account.data && <div className="grid gap-3 rounded-md bg-surface p-5"><p>Conectado como <strong>{account.data.account.name}</strong>.</p><Button type="button" variant="outline" disabled={logout.isPending} onClick={() => logout.mutate()}>Sair desta conta</Button></div>}
      {account.isError && <p role="alert" className="text-copy-secondary">Não foi possível verificar o acesso. Tente novamente.</p>}
      {!account.data && <div className="grid gap-3 sm:grid-cols-2">{demoAccounts.map((demo) => <Button key={demo.id} type="button" variant="outline" disabled={!account.isSuccess || login.isPending} onClick={() => selectAccount(demo.id)}>Entrar como {demo.name}</Button>)}</div>}
      {login.isError && <p role="alert" className="text-copy-secondary">Não foi possível entrar. Tente novamente.</p>}
      {retorno === '/favoritos'
        ? <Link to="/favoritos" className="text-caption-13-medium text-primary underline underline-offset-4">Continuar para a página anterior</Link>
        : retorno === '/carrinho'
          ? <Link to="/carrinho" className="text-caption-13-medium text-primary underline underline-offset-4">Continuar para a página anterior</Link>
          : retorno === '/pagamento'
            ? <Link to="/pagamento" className="text-caption-13-medium text-primary underline underline-offset-4">Continuar para a página anterior</Link>
            : <Link to="/" search={{}} className="text-caption-13-medium text-primary underline underline-offset-4">Continuar para a página anterior</Link>}
    </Container>
  );
}
