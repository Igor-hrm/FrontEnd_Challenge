import { useEffect, useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import type { CollectorWallet, WalletCollection } from '@/api/marketplace';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { marketplaceErrorMessage, useWalletActions, useWallets } from '@/hooks/use-marketplace';
import { ProfileLayout } from './profile';

const networks = [
  { value: 'ethereum', label: 'Ethereum' },
  { value: 'polygon', label: 'Polygon' },
  { value: 'base', label: 'Base' },
  { value: 'arbitrum', label: 'Arbitrum' },
];

const walletTypes = [
  { value: 'metamask', label: 'MetaMask' },
  { value: 'walletconnect', label: 'WalletConnect' },
  { value: 'coinbase', label: 'Coinbase Wallet' },
];

function WalletField({
  id,
  label,
  value,
  onChange,
  required = false,
  type = 'text',
  placeholder,
  maxLength,
  autoComplete,
  pattern,
  minLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
  placeholder?: string;
  maxLength?: number;
  autoComplete?: string;
  pattern?: string;
  minLength?: number;
}) {
  return (
    <div className="grid gap-[10px]">
      <label htmlFor={id} className="flex h-[29px] items-center text-caption-13-medium text-foreground">
        {label}{required && <span className="ml-1 text-primary" aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        required={required}
        placeholder={placeholder}
        maxLength={maxLength}
        minLength={minLength}
        autoComplete={autoComplete}
        pattern={pattern}
        className="h-10 w-full min-w-0 rounded-[4px] border border-border bg-transparent px-3 text-left text-caption-13-regular-16 text-foreground placeholder:text-copy-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
}

function WalletSelect({
  id,
  label,
  value,
  onChange,
  placeholder,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div className="grid gap-[10px]">
      <label htmlFor={id} className="flex h-[29px] items-center text-caption-13-medium text-foreground">
        {label}<span className="ml-1 text-primary" aria-hidden="true">*</span>
      </label>
      <div className="relative">
        <select
          id={id}
          name={id}
          required
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="h-10 w-full min-w-0 appearance-none rounded-[4px] border border-border bg-canvas px-3 pr-10 text-left text-caption-13-regular-16 text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">{placeholder}</option>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <img src="/icons/wallets/select-arrow.svg" alt="" width="20" height="20" aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
      </div>
    </div>
  );
}

function EnsField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="grid gap-[10px]">
      <label htmlFor="wallet-ens-name" className="flex h-[29px] items-center text-caption-13-medium text-foreground">
        Nome ENS<span className="ml-1 text-primary" aria-hidden="true">*</span>
      </label>
      <div className="flex gap-2">
        <div className="relative w-[78px] shrink-0">
          <select aria-label="Sufixo ENS" value="eth" disabled className="h-10 w-full appearance-none rounded-[4px] border border-border bg-canvas pl-2 pr-6 text-left text-caption-13-regular-16 text-foreground">
            <option value="eth">.eth</option>
          </select>
          <img src="/icons/wallets/ens-arrow.svg" alt="" width="20" height="20" aria-hidden="true" className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2" />
        </div>
        <input
          id="wallet-ens-name"
          name="ensName"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          required
          minLength={2}
          maxLength={64}
          pattern="[a-zA-Z0-9-]{2,64}"
          placeholder="seunome"
          className="h-10 min-w-0 flex-1 rounded-[4px] border border-border bg-transparent px-3 text-left text-caption-13-regular-16 text-foreground placeholder:text-copy-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
    </div>
  );
}

function emptySecondaryWallet(id: string): CollectorWallet {
  return {
    id,
    displayName: '',
    alias: '',
    network: '',
    profileName: '',
    address: '',
    secondaryAddress: '',
    walletType: '',
    referralCode: '',
    email: '',
    ensName: '',
    ensSuffix: 'eth',
  };
}

function cloneWallets(wallets: WalletCollection): WalletCollection {
  return {
    primary: { ...wallets.primary },
    secondary: wallets.secondary.map((wallet) => ({ ...wallet })),
    secondaryUsesPrimary: wallets.secondaryUsesPrimary,
  };
}

export function WalletsPage() {
  const walletsQuery = useWallets();
  const { update } = useWalletActions();
  const [draft, setDraft] = useState<WalletCollection | null>(null);

  useEffect(() => {
    if (walletsQuery.data) setDraft(cloneWallets(walletsQuery.data));
  }, [walletsQuery.data]);

  function updatePrimary<Key extends keyof CollectorWallet>(key: Key, value: CollectorWallet[Key]) {
    setDraft((current) => current ? { ...current, primary: { ...current.primary, [key]: value } } : current);
  }

  function updateSecondary<Key extends keyof CollectorWallet>(id: string, key: Key, value: CollectorWallet[Key]) {
    setDraft((current) => current ? {
      ...current,
      secondary: current.secondary.map((wallet) => wallet.id === id ? { ...wallet, [key]: value } : wallet),
    } : current);
  }

  function addSecondary() {
    setDraft((current) => current
      ? { ...current, secondary: [...current.secondary, emptySecondaryWallet(crypto.randomUUID())] }
      : current);
  }

  function removeSecondary(id: string) {
    setDraft((current) => current
      ? { ...current, secondary: current.secondary.filter((wallet) => wallet.id !== id) }
      : current);
  }

  function saveWallets(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft) update.mutate(draft);
  }

  if (walletsQuery.isError) {
    return <ProfileLayout section="wallets">
      <div role="alert" className="grid justify-items-start gap-4">
        <h2 className="text-body-large-16-bold-20">Carteira principal</h2>
        <p>{marketplaceErrorMessage(walletsQuery.error, 'Não foi possível carregar suas carteiras.')}</p>
        <Button type="button" variant="outline" onClick={() => void walletsQuery.refetch()}>Tentar novamente</Button>
      </div>
    </ProfileLayout>;
  }

  if (walletsQuery.isPending || !draft) {
    return <ProfileLayout section="wallets">
      <div role="status" aria-label="Carregando carteiras" aria-busy="true" className="grid gap-8">
        <Skeleton className="h-6 w-56" />
        <div className="grid gap-6 md:grid-cols-2">{[0, 1, 2, 3, 4, 5].map((index) => <Skeleton key={index} className="h-[79px] w-full" />)}</div>
        <Skeleton className="h-10 w-32" />
      </div>
    </ProfileLayout>;
  }

  const wallet = draft.primary;

  return (
    <ProfileLayout section="wallets">
      <form onSubmit={saveWallets} className="grid gap-8">
        <section aria-labelledby="primary-wallet-heading" className="grid gap-8">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="grid gap-2">
              <h2 id="primary-wallet-heading" className="text-body-large-17-bold-16">Carteira principal</h2>
              <p className="max-w-2xl text-caption-13-regular-16 text-copy-secondary">Estas carteiras ficam disponíveis no pagamento e para receber NFTs comprados.</p>
            </div>
            <button type="button" onClick={() => document.getElementById('wallet-display-name')?.focus()} className="text-caption-13-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Adicionar</button>
          </header>

          <div className="grid gap-x-7 gap-y-6 md:grid-cols-2">
            <WalletField id="wallet-display-name" label="Nome de exibição" value={wallet.displayName} onChange={(value) => updatePrimary('displayName', value)} required maxLength={40} />
            <WalletField id="wallet-alias" label="Apelido da carteira" value={wallet.alias} onChange={(value) => updatePrimary('alias', value)} required maxLength={40} placeholder="Ex.: Minha carteira" />
            <WalletSelect id="wallet-network" label="Rede" value={wallet.network} onChange={(value) => updatePrimary('network', value)} placeholder="Selecione uma rede" options={networks} />
            <WalletField id="wallet-profile-name" label="Nome do perfil" value={wallet.profileName} onChange={(value) => updatePrimary('profileName', value)} required maxLength={40} autoComplete="name" />
            <WalletField id="wallet-address" label="Endereço da carteira" value={wallet.address} onChange={(value) => updatePrimary('address', value)} required maxLength={42} minLength={42} pattern="0x[a-fA-F0-9]{40}" placeholder="Endereço 0x da carteira" autoComplete="off" />
            <div className="pt-[39px]">
              <label htmlFor="wallet-secondary-address" className="sr-only">ENS ou carteira secundária (opcional)</label>
              <input id="wallet-secondary-address" name="secondaryAddress" value={wallet.secondaryAddress} onChange={(event) => updatePrimary('secondaryAddress', event.currentTarget.value)} maxLength={255} placeholder="ENS ou carteira secundária (opcional)" className="h-10 w-full rounded-[4px] border border-border bg-transparent px-3 text-left text-caption-13-regular-16 text-foreground placeholder:text-copy-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
            <WalletSelect id="wallet-type" label="Tipo de carteira" value={wallet.walletType} onChange={(value) => updatePrimary('walletType', value)} placeholder="Selecione uma carteira" options={walletTypes} />
            <WalletField id="wallet-referral-code" label="Código de indicação" value={wallet.referralCode} onChange={(value) => updatePrimary('referralCode', value)} required maxLength={32} />
            <WalletField id="wallet-email" label="E-mail" value={wallet.email} onChange={(value) => updatePrimary('email', value)} required type="email" autoComplete="email" />
            <EnsField value={wallet.ensName} onChange={(value) => updatePrimary('ensName', value)} />
          </div>

          {update.isError && <p role="alert" className="text-caption-13-regular-16 text-primary">{marketplaceErrorMessage(update.error, 'Não foi possível salvar a carteira.')}</p>}
          {update.isSuccess && <p role="status" className="text-caption-13-regular-16 text-primary">Carteiras salvas.</p>}
          <Button type="submit" disabled={update.isPending} className="h-10 w-fit min-w-[131px]">
            {update.isPending ? 'Salvando…' : 'Salvar carteira'}
          </Button>
        </section>

        <section aria-labelledby="secondary-wallet-heading" className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="secondary-wallet-heading" className="text-body-large-17-bold-16">Carteira secundária</h2>
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-caption-12-regular-16 text-copy-secondary">
                <input type="checkbox" checked={draft.secondaryUsesPrimary} onChange={(event) => {
                  const checked = event.currentTarget.checked;
                  setDraft((current) => current ? { ...current, secondaryUsesPrimary: checked } : current);
                }} className="size-4 appearance-none rounded-full border border-primary bg-transparent checked:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas" />
                Igual à carteira principal
              </label>
              <button type="button" onClick={addSecondary} className="text-caption-13-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Adicionar</button>
            </div>
          </div>

          {draft.secondary.length === 0 ? (
            <p className="text-caption-13-regular-16 text-copy-secondary">Você ainda não adicionou uma carteira secundária.</p>
          ) : (
            <div className="grid gap-4">
              {draft.secondary.map((secondary, index) => (
                <article key={secondary.id} className="grid gap-4 rounded-md bg-surface p-4">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-body-14-bold-20">Carteira secundária {index + 1}</h3>
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeSecondary(secondary.id)} aria-label={`Remover carteira secundária ${index + 1}`} className="text-copy-secondary">
                      <Trash2 aria-hidden="true" size={16} />Remover
                    </Button>
                  </div>
                  {draft.secondaryUsesPrimary ? (
                    <p className="text-caption-13-regular-16 text-copy-secondary">Esta carteira usará os mesmos dados da carteira principal.</p>
                  ) : (
                    <div className="grid gap-x-7 gap-y-6 md:grid-cols-2">
                      <WalletField id={`secondary-${secondary.id}-alias`} label="Apelido da carteira" value={secondary.alias} onChange={(value) => updateSecondary(secondary.id, 'alias', value)} required maxLength={40} />
                      <WalletSelect id={`secondary-${secondary.id}-network`} label="Rede" value={secondary.network} onChange={(value) => updateSecondary(secondary.id, 'network', value)} placeholder="Selecione uma rede" options={networks} />
                      <WalletField id={`secondary-${secondary.id}-address`} label="Endereço da carteira" value={secondary.address} onChange={(value) => updateSecondary(secondary.id, 'address', value)} required maxLength={42} minLength={42} pattern="0x[a-fA-F0-9]{40}" placeholder="Endereço 0x da carteira" />
                      <WalletSelect id={`secondary-${secondary.id}-type`} label="Tipo de carteira" value={secondary.walletType} onChange={(value) => updateSecondary(secondary.id, 'walletType', value)} placeholder="Selecione uma carteira" options={walletTypes} />
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </form>
    </ProfileLayout>
  );
}
