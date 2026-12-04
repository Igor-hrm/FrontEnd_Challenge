import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Activity, AlertTriangle, Download, Eye, EyeOff, Heart, LogOut, MapPin, ShoppingCart, Tag, UserRound, type LucideIcon } from 'lucide-react';
import type { CollectorActivity, CollectorProfile } from '@/api/marketplace';
import { Container } from '@/components/layout/container';
import { NftCard } from '@/components/catalog/nft-card';
import { NftCardSkeleton } from '@/components/catalog/nft-card-skeleton';
import { MobilePageHeader } from '@/components/layout/mobile-page-header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { marketplaceErrorMessage, useAccount, useAccountActions, useCartActions, useCartOffers, useCartSummary, useCollectorActivity, useFavorites, useProfile, useProfileActions } from '@/hooks/use-marketplace';

const profileRoutes = {
  profile: '/perfil',
  wallets: '/perfil/carteiras',
  activity: '/perfil/atividade',
  wishlist: '/perfil/lista-de-interesse',
  offers: '/perfil/ofertas',
  downloads: '/perfil/arquivos-baixados',
  support: '/perfil/suporte',
} as const;

export type ProfileSection = keyof typeof profileRoutes;
type ProfilePlaceholderSection = Exclude<ProfileSection, 'profile' | 'offers' | 'wallets' | 'activity' | 'wishlist'>;

const activityDateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

const profileMenu = [
  { label: 'Dados do perfil', section: 'profile', to: profileRoutes.profile, icon: UserRound },
  { label: 'Carteiras', section: 'wallets', to: profileRoutes.wallets, icon: MapPin },
  { label: 'Atividade', section: 'activity', to: profileRoutes.activity, icon: Activity },
  { label: 'Lista de interesse', section: 'wishlist', to: profileRoutes.wishlist, icon: Heart },
  { label: 'Ofertas', section: 'offers', to: profileRoutes.offers, icon: Tag },
  { label: 'Arquivos baixados', section: 'downloads', to: profileRoutes.downloads, icon: Download },
  { label: 'Suporte', section: 'support', to: profileRoutes.support, icon: AlertTriangle },
] satisfies Array<{ label: string; section: ProfileSection; to: (typeof profileRoutes)[ProfileSection]; icon: LucideIcon }>;

export function ProfileLayout({ section, children }: { section: ProfileSection; children: ReactNode }) {
  const account = useAccount();
  const { logout } = useAccountActions();
  const navigate = useNavigate();
  const returnTo = profileRoutes[section];
  const mobileTitle = section === 'offers'
    ? 'Ofertas para você'
    : profileMenu.find((item) => item.section === section)?.label ?? 'Meu perfil';

  useEffect(() => {
    if (account.isSuccess && !account.data) {
      void navigate({ to: '/entrar', search: { retorno: returnTo }, replace: true });
    }
  }, [account.data, account.isSuccess, navigate, returnTo]);

  if (account.isPending) {
    return <Container className="py-12"><p role="status">Carregando seu perfil…</p></Container>;
  }
  if (account.isError) {
    return <Container className="py-12"><p role="alert">Não foi possível verificar sua sessão.</p></Container>;
  }
  if (!account.data) return null;

  return (
    <Container className="grid max-w-[1200px] gap-7 px-6 py-8 md:grid-cols-[310px_minmax(0,1fr)] md:px-0 md:py-8">
      {section !== 'profile' && <MobilePageHeader title={mobileTitle} fallbackTo="profile" asHeading={false} className="mb-0 md:hidden" />}
      <aside className="h-fit overflow-hidden rounded-md bg-surface">
        <h1 className="px-4 pb-2 pt-4 text-body-large-16-bold-20">Meu perfil</h1>
        <nav aria-label="Menu do perfil" className="grid grid-cols-2 gap-1 px-2 pb-2 md:grid-cols-1 md:px-0 md:pb-0">
          {profileMenu.map(({ label, section: target, to, icon: Icon }) => (
            <Link
              key={label}
              to={to}
              aria-current={section === target ? 'page' : undefined}
              className={`flex min-h-10 items-center gap-3 border-l-4 px-2 text-left text-caption-13-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-h-[45px] md:px-3 ${section === target ? 'border-primary bg-primary/10 text-primary' : 'border-transparent text-primary hover:bg-primary/5'}`}
            >
              <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="border-t border-border-soft">
          <Button
            type="button"
            variant="ghost"
            disabled={logout.isPending}
            onClick={() => logout.mutate(undefined, { onSuccess: () => void navigate({ to: '/' }) })}
            className="h-10 w-full justify-start rounded-none px-4 text-primary md:h-10"
          >
            <LogOut aria-hidden="true" size={17} />
            {logout.isPending ? 'Saindo…' : 'Sair'}
          </Button>
        </div>
        {logout.isError && <p role="alert" className="px-4 py-2 text-caption-12-regular-16">{marketplaceErrorMessage(logout.error, 'Não foi possível sair. Tente novamente.')}</p>}
      </aside>
      <main className="min-w-0">{children}</main>
    </Container>
  );
}

function ProfileInput({
  id,
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  autoComplete,
  placeholder,
  maxLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  maxLength?: number;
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
        autoComplete={autoComplete}
        required={required}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-[4px] border border-border bg-transparent px-3 text-left text-caption-13-regular-16 text-foreground placeholder:text-copy-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
}

function ProfilePasswordInput({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-caption-13-medium">{label}</label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          autoComplete={id === 'profile-current-password' ? 'current-password' : 'new-password'}
          required
          minLength={8}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-[4px] border border-border bg-transparent px-3 pr-12 text-left text-caption-13-regular-16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`} aria-pressed={visible} className="absolute inset-y-0 right-2 grid w-8 place-items-center text-copy-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {visible ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
        </button>
      </div>
    </div>
  );
}

function ProfileForm() {
  const profile = useProfile();
  const { update, changePassword } = useProfileActions();
  const fileInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<CollectorProfile | null>(null);
  const [avatarError, setAvatarError] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);

  useEffect(() => {
    if (profile.data) setDraft(profile.data);
  }, [profile.data]);

  function setField<Key extends keyof CollectorProfile>(key: Key, value: CollectorProfile[Key]) {
    setDraft((current) => current ? { ...current, [key]: value } : current);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft) update.mutate(draft);
  }

  function selectAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 1_000_000) {
      setAvatarError('Escolha uma imagem PNG, JPG ou WebP de até 1 MB.');
      return;
    }
    setAvatarError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setField('avatarDataUrl', reader.result);
      else setAvatarError('Não foi possível abrir essa imagem.');
    };
    reader.onerror = () => setAvatarError('Não foi possível abrir essa imagem.');
    reader.readAsDataURL(file);
  }

  function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError('');
    setPasswordSaved(false);
    if (newPassword !== confirmPassword) {
      setPasswordError('A nova senha e a confirmação precisam ser iguais.');
      return;
    }
    changePassword.mutate({ currentPassword, newPassword }, {
      onSuccess: () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordSaved(true);
      },
    });
  }

  if (profile.isError) {
    return <div className="grid justify-items-start gap-4" role="alert">
      <h2 className="text-body-large-16-bold-20">Perfil do colecionador</h2>
      <p>{marketplaceErrorMessage(profile.error, 'Não foi possível carregar seu perfil.')}</p>
      <Button type="button" variant="outline" onClick={() => void profile.refetch()}>Tentar novamente</Button>
    </div>;
  }

  if (profile.isPending || !draft) {
    return <div role="status" aria-label="Carregando perfil" aria-busy="true" className="grid gap-8">
      <Skeleton className="h-6 w-56" />
      <div className="grid gap-6 md:grid-cols-2">{[0, 1, 2, 3, 4, 5].map((item) => <Skeleton key={item} className="h-[79px] w-full" />)}</div>
      <Skeleton className="h-64 w-full max-w-[417px]" />
    </div>;
  }

  return (
    <div className="grid gap-8">
      <h2 className="text-body-large-16-bold-20">Perfil do colecionador</h2>
      <form onSubmit={saveProfile} className="grid gap-x-7 gap-y-6 md:grid-cols-2">
        <ProfileInput id="profile-display-name" label="Nome de exibição" value={draft.displayName} onChange={(value) => setField('displayName', value)} required maxLength={40} autoComplete="name" />
        <ProfileInput id="profile-username" label="Nome de usuário" value={draft.username} onChange={(value) => setField('username', value)} required maxLength={24} autoComplete="nickname" />
        <ProfileInput id="profile-email" label="E-mail" value={draft.email} onChange={(value) => setField('email', value)} type="email" required autoComplete="email" />
        <div className="grid gap-[10px]">
          <label htmlFor="profile-ens-name" className="flex h-[29px] items-center text-caption-13-medium">Nome ENS<span className="ml-1 text-primary" aria-hidden="true">*</span></label>
          <div className="flex gap-2">
            <select aria-label="Sufixo ENS" value={draft.ensSuffix} onChange={() => setField('ensSuffix', 'eth')} className="h-10 w-[78px] rounded-[4px] border border-border bg-canvas px-2 text-left text-caption-13-regular-16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="eth">.eth</option>
            </select>
            <input id="profile-ens-name" name="ensName" value={draft.ensName} onChange={(event) => setField('ensName', event.target.value)} required maxLength={64} placeholder="seunome" className="h-10 min-w-0 flex-1 rounded-[4px] border border-border bg-transparent px-3 text-left text-caption-13-regular-16 placeholder:text-copy-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
        </div>
        <ProfileInput id="profile-wallet-nickname" label="Apelido da carteira" value={draft.walletNickname} onChange={(value) => setField('walletNickname', value)} required maxLength={40} placeholder="Ex.: Minha carteira" />
        <div className="grid content-start gap-2">
          <label className="text-caption-13-medium">Avatar</label>
          <div className="flex min-h-[50px] flex-wrap items-center gap-3">
            <div className="grid size-[50px] shrink-0 place-items-center overflow-hidden rounded-full bg-surface text-primary">
              {draft.avatarDataUrl
                ? <img src={draft.avatarDataUrl} alt="Avatar atual" className="size-full object-cover" />
                : <UserRound aria-hidden="true" size={24} />}
            </div>
            <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" onChange={selectAvatar} className="sr-only" aria-label="Selecionar avatar" />
            <Button type="button" size="sm" onClick={() => fileInput.current?.click()}>Alterar</Button>
            <Button type="button" variant="ghost" size="sm" disabled={!draft.avatarDataUrl} onClick={() => setField('avatarDataUrl', null)}>Remover</Button>
          </div>
          {avatarError && <p role="alert" className="text-caption-12-regular-16 text-primary">{avatarError}</p>}
        </div>
        <div className="grid gap-5 md:col-span-2">
          {update.isError && <p role="alert" className="text-caption-13-regular-16">{marketplaceErrorMessage(update.error, 'Não foi possível salvar o perfil.')}</p>}
          {update.isSuccess && <p role="status" className="text-caption-13-regular-16 text-primary">Perfil atualizado.</p>}
          <Button type="submit" disabled={update.isPending} className="h-10 w-[131px]">
            {update.isPending ? 'Salvando…' : 'Salvar'}
          </Button>
        </div>
      </form>

      <section aria-labelledby="profile-password-heading" className="grid gap-5">
        <h3 id="profile-password-heading" className="text-body-large-16-bold-20">Alterar senha</h3>
        <form onSubmit={savePassword} className="grid max-w-[417px] gap-5">
          <ProfilePasswordInput id="profile-current-password" label="Senha atual" value={currentPassword} onChange={setCurrentPassword} />
          <ProfilePasswordInput id="profile-new-password" label="Nova senha" value={newPassword} onChange={setNewPassword} />
          <ProfilePasswordInput id="profile-confirm-password" label="Confirmar nova senha" value={confirmPassword} onChange={setConfirmPassword} />
          {passwordError && <p role="alert" className="text-caption-13-regular-16">{passwordError}</p>}
          {changePassword.isError && <p role="alert" className="text-caption-13-regular-16">{marketplaceErrorMessage(changePassword.error, 'Não foi possível alterar a senha.')}</p>}
          {passwordSaved && <p role="status" className="text-caption-13-regular-16 text-primary">Senha alterada.</p>}
          <Button type="submit" disabled={changePassword.isPending} className="h-10 w-[131px]">{changePassword.isPending ? 'Salvando…' : 'Salvar senha'}</Button>
        </form>
      </section>
    </div>
  );
}

function Offers() {
  const offers = useCartOffers();
  const summary = useCartSummary();
  const { applyCoupon } = useCartActions();
  const navigate = useNavigate();
  const isApplied = summary.data?.coupon?.code === 'KURIO30';

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <h2 className="sr-only md:not-sr-only md:text-body-large-16-bold-20">Ofertas para você</h2>
          <p className="text-caption-13-regular-22 text-copy-secondary">Descontos de até 30% nos NFTs que já estão no seu carrinho.</p>
        </div>
        {offers.data && offers.data.length > 0 && (
          <Button
            type="button"
            disabled={applyCoupon.isPending || isApplied}
            onClick={() => applyCoupon.mutate('KURIO30', { onSuccess: () => void navigate({ to: '/carrinho' }) })}
          >
            {isApplied ? 'Desconto aplicado' : applyCoupon.isPending ? 'Aplicando…' : 'Aplicar 30% no carrinho'}
          </Button>
        )}
      </div>
      {applyCoupon.isError && <p role="alert">{marketplaceErrorMessage(applyCoupon.error, 'Não foi possível aplicar a oferta.')}</p>}
      {offers.isPending && <div role="status" aria-label="Carregando ofertas" aria-busy="true" className="grid gap-4">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-28 w-full" />)}</div>}
      {offers.isError && <div role="alert" className="grid justify-items-start gap-3"><p>{marketplaceErrorMessage(offers.error, 'Não foi possível carregar suas ofertas.')}</p><Button type="button" variant="outline" onClick={() => void offers.refetch()}>Tentar novamente</Button></div>}
      {offers.isSuccess && offers.data.length === 0 && (
        <div className="grid justify-items-start gap-3 rounded-md bg-surface p-6">
          <p>Adicione NFTs ao carrinho para receber ofertas personalizadas.</p>
          <Button asChild><Link to="/mercado">Explorar NFTs</Link></Button>
        </div>
      )}
      {offers.isSuccess && offers.data.length > 0 && (
        <ul className="grid gap-4">
          {offers.data.map(({ nft, edition, quantity, discountPercent, originalPriceEth, offeredPriceEth }) => (
            <li key={`${nft.id}-${edition.id}`} className="flex flex-col gap-4 rounded-md bg-surface p-4 sm:flex-row sm:items-center">
              <img src={nft.imageUrl} alt={nft.name} className="size-20 rounded-md object-cover" />
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-body-14-bold-20">{nft.name}</h3>
                <p className="mt-1 text-caption-13-regular-16 text-copy-secondary">Edição {edition.name} · {quantity} no carrinho</p>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-caption-13-regular-16">
                  <span className="text-copy-secondary line-through">{originalPriceEth} ETH</span>
                  <strong className="text-primary">{offeredPriceEth} ETH</strong>
                  <span className="rounded-sm bg-primary/15 px-2 py-1 text-primary">-{discountPercent}%</span>
                </p>
              </div>
              <Button asChild variant="outline"><Link to="/mercado/nfts/$id" params={{ id: nft.id }}>Ver NFT</Link></Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ProfilePage() {
  return <ProfileLayout section="profile"><ProfileForm /></ProfileLayout>;
}

export function ProfileOffersPage() {
  return <ProfileLayout section="offers"><Offers /></ProfileLayout>;
}

function ActivityItem({ entry }: { entry: CollectorActivity }) {
  const isFavorite = entry.action === 'favorite';
  const ActionIcon = isFavorite ? Heart : ShoppingCart;
  const actionLabel = isFavorite ? 'Adicionado aos favoritos' : 'Adicionado ao carrinho';

  return (
    <li className="flex items-center gap-4 rounded-md bg-surface p-4">
      <Link to="/mercado/nfts/$id" params={{ id: entry.nft.id }} className="flex min-w-0 flex-1 items-center gap-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <img src={entry.nft.imageUrl} alt="" className="size-16 shrink-0 rounded-md object-cover sm:size-20" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-caption-13-medium text-primary">
            <ActionIcon aria-hidden="true" size={16} />
            {actionLabel}
          </span>
          <span className="mt-1 block truncate text-body-14-bold-20 text-foreground">{entry.nft.name}</span>
          {entry.edition && <span className="mt-1 block text-caption-12-regular-16 text-copy-secondary">Edição {entry.edition.name}</span>}
        </span>
      </Link>
      <time dateTime={entry.createdAt} className="shrink-0 text-right text-caption-12-regular-16 text-copy-secondary">
        {activityDateFormatter.format(new Date(entry.createdAt))}
      </time>
    </li>
  );
}

export function ProfileActivityPage() {
  const activity = useCollectorActivity();

  return (
    <ProfileLayout section="activity">
      <section aria-labelledby="profile-activity-heading" className="grid gap-5">
        <h2 id="profile-activity-heading" className="sr-only md:not-sr-only md:text-body-large-16-bold-20">Atividade</h2>
        {activity.isPending && <div role="status" aria-label="Carregando atividade" aria-busy="true" className="grid gap-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-24 w-full" />)}</div>}
        {activity.isError && <div role="alert" className="grid justify-items-start gap-3"><p>{marketplaceErrorMessage(activity.error, 'Não foi possível carregar sua atividade.')}</p><Button type="button" variant="outline" onClick={() => void activity.refetch()}>Tentar novamente</Button></div>}
        {activity.isSuccess && activity.data.length === 0 && (
          <div className="grid justify-items-start gap-3 rounded-md bg-surface p-5">
            <p className="text-caption-13-regular-16 text-copy-secondary">Suas ações no carrinho e nos favoritos vão aparecer aqui.</p>
            <Button asChild><Link to="/mercado" search={{}}>Explorar NFTs</Link></Button>
          </div>
        )}
        {activity.isSuccess && activity.data.length > 0 && <ul aria-label="Atividades recentes" className="grid gap-3">{activity.data.map((entry) => <ActivityItem key={entry.id} entry={entry} />)}</ul>}
      </section>
    </ProfileLayout>
  );
}

export function ProfileWishlistPage() {
  const favorites = useFavorites();

  return (
    <ProfileLayout section="wishlist">
      <section aria-labelledby="profile-wishlist-heading" className="grid gap-5">
        <div className="grid gap-2">
          <h2 id="profile-wishlist-heading" className="sr-only md:not-sr-only md:text-body-large-16-bold-20">Lista de interesse</h2>
          <p className="text-caption-13-regular-16 text-copy-secondary">Seus NFTs favoritos ficam salvos nesta lista.</p>
        </div>
        {favorites.isPending && <div role="status" aria-label="Carregando lista de interesse" aria-busy="true" className="grid grid-cols-2 gap-4">{[0, 1, 2, 3].map((item) => <NftCardSkeleton key={item} />)}</div>}
        {favorites.isError && <div role="alert" className="grid justify-items-start gap-3"><p>{marketplaceErrorMessage(favorites.error, 'Não foi possível carregar seus favoritos.')}</p><Button type="button" variant="outline" onClick={() => void favorites.refetch({})}>Tentar novamente</Button></div>}
        {favorites.isSuccess && favorites.data.length === 0 && (
          <div className="grid justify-items-start gap-3 rounded-md bg-surface p-5">
            <p className="text-caption-13-regular-16 text-copy-secondary">Você ainda não adicionou NFTs aos favoritos.</p>
            <Button asChild><Link to="/mercado" search={{}}>Explorar NFTs</Link></Button>
          </div>
        )}
        {favorites.isSuccess && favorites.data.length > 0 && <ul aria-label="NFTs favoritos" className="grid grid-cols-2 gap-4 xl:grid-cols-3">{favorites.data.map((nft) => <li key={nft.id}><NftCard nft={nft} /></li>)}</ul>}
      </section>
    </ProfileLayout>
  );
}

export function ProfileSectionPage({ section }: { section: ProfilePlaceholderSection }) {
  const label = profileMenu.find((item) => item.section === section)?.label ?? 'Perfil';

  return (
    <ProfileLayout section={section}>
      <section aria-labelledby="profile-section-heading" className="grid justify-items-start gap-4">
        <h2 id="profile-section-heading" className="sr-only md:not-sr-only md:text-body-large-16-bold-20">{label}</h2>
        {section === 'support' ? (
          <div className="grid justify-items-start gap-3 text-caption-13-regular-16 text-copy-secondary">
            <p>Precisa de ajuda? Fale com a gente:</p>
            <a className="text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href="mailto:contato@email.com">contato@email.com</a>
            <a className="text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href="tel:+551140028922">+55 11 4002 8922</a>
          </div>
        ) : (
          <p role="status" aria-live="polite" className="text-caption-13-regular-16 text-copy-secondary">Esta área ainda não está implementada.</p>
        )}
      </section>
    </ProfileLayout>
  );
}
