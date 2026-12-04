import { useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { Facebook, Instagram, Linkedin, Twitter, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';

const benefits = [
  { mark: 'W', title: 'Segurança da carteira', description: 'Proteja sua carteira e colecione arte digital verificada com confiança.' },
  { mark: 'C', title: 'Criadores em destaque', description: 'Conheça artistas, estúdios e comunidades que moldam a cultura digital na rede.' },
  { mark: 'D', title: 'Alertas de lançamentos', description: 'Receba calendários de cunhagem, novidades de listas de acesso e análises do mercado.' },
];

const linkColumns = [
  {
    title: 'Meu perfil',
    links: [
      { label: 'Meu perfil', href: '/entrar?retorno=%2F' },
      { label: 'Minha coleção', href: '/favoritos' },
      { label: 'Atividade', href: '/favoritos' },
      { label: 'Estúdio do criador', href: '/criadores' },
      { label: 'Lista de interesse', href: '/favoritos' },
    ],
  },
  {
    title: 'Central de ajuda',
    links: [
      { label: 'Central de ajuda', href: '/aprenda' },
      { label: 'Como comprar NFTs', href: '/aprenda' },
      { label: 'Carteira e segurança', href: '/aprenda' },
      { label: 'Política do mercado', href: '/mercado' },
      { label: 'Denunciar item', href: '/aprenda' },
    ],
  },
  {
    title: 'Coleções',
    links: [
      { label: 'Arte digital', href: '/mercado' },
      { label: 'Fotografia', href: '/mercado' },
      { label: 'Música', href: '/mercado' },
      { label: 'Arte 3D', href: '/mercado' },
      { label: 'Utilidade', href: '/mercado' },
    ],
  },
];

const socialLinks = [
  { name: 'Facebook', href: 'https://facebook.com', Icon: Facebook },
  { name: 'Instagram', href: 'https://instagram.com', Icon: Instagram },
  { name: 'Twitter', href: 'https://twitter.com', Icon: Twitter },
  { name: 'LinkedIn', href: 'https://linkedin.com', Icon: Linkedin },
  { name: 'YouTube', href: 'https://youtube.com', Icon: Youtube },
];

function NewsletterForm() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  }

  return (
    <section aria-labelledby="newsletter-title" className="grid content-start gap-3 xl:pl-4">
      <h2 id="newsletter-title" className="text-body-large-18-bold-16">Antecipe-se ao próximo lançamento</h2>
      <form onSubmit={handleSubmit} className="flex min-w-0 overflow-hidden rounded-md bg-surface-dark focus-within:ring-2 focus-within:ring-ring">
        <label htmlFor="newsletter-email" className="sr-only">Seu e-mail</label>
        <input id="newsletter-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="digite seu e-mail..." className="h-10 min-w-0 flex-1 bg-transparent px-3 text-caption-12-regular-16 text-foreground placeholder:text-copy-secondary focus-visible:outline-none" />
        <Button type="submit" size="sm" className="h-10 shrink-0 rounded-none rounded-r-md px-3">Enviar</Button>
      </form>
      {submitted
        ? <p role="status" className="text-caption-13-regular-22 text-copy-secondary">Obrigado! Esta prévia não envia nem salva seu e-mail.</p>
        : <p className="text-caption-13-regular-22 text-copy-secondary">Receba lançamentos selecionados, histórias de criadores e novidades do mercado.</p>}
    </section>
  );
}

export function HomeFooter() {
  return (
    <footer className="bg-surface text-foreground">
      <div className="grid gap-8 px-5 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:px-8 xl:grid-cols-[265px_265px_265px_357px] xl:gap-0 xl:pl-8 xl:pr-4 xl:pt-8 xl:pb-5">
        {benefits.map(({ mark, title, description }, index) => (
          <section key={title} className={`grid content-start gap-2 xl:px-4 ${index < benefits.length - 1 ? 'xl:border-r xl:border-border-soft' : ''}`}>
            <span aria-hidden="true" className="grid size-[74px] place-items-center rounded-full bg-primary text-heading-24-bold text-ink">{mark}</span>
            <h2 className="mt-1 text-body-large-17-bold-16">{title}</h2>
            <p className="max-w-[13rem] text-body-14-regular-22 text-copy-secondary">{description}</p>
          </section>
        ))}
        <NewsletterForm />
      </div>

      <div className="flex min-h-[88px] items-center bg-surface-dark px-5 py-6 md:px-8">
        <div className="mx-auto grid w-full max-w-[1136px] grid-cols-2 items-center gap-x-5 gap-y-4 text-body-14-regular-22 sm:grid-cols-4 xl:grid-cols-[210.667px_210.667px_210.667px_228px] xl:justify-between">
          <Link to="/" search={{}} aria-label="Kurio, início" className="justify-self-start rounded-sm text-body-14-bold-16 tracking-[0.1em] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">KURIO</Link>
          <p className="text-copy-secondary">Feito para colecionadores, criadores e cultura</p>
          <a href="mailto:contato@email.com" className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">contato@email.com</a>
          <a href="tel:+551140028922" className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">+55 11 4002 8922</a>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-8 px-5 pt-8 pb-[30px] sm:grid-cols-2 md:grid-cols-2 md:px-8 lg:grid-cols-4 xl:grid-cols-[179px_179px_179px_280px] xl:justify-between">
        {linkColumns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="grid content-start gap-2">
          <h2 className="text-body-large-18-bold-16">{column.title}</h2>
            <ul className="grid gap-y-0">
              {column.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-body-14-regular-30 text-copy-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="grid content-start gap-6">
          <section aria-labelledby="social-title" className="grid gap-3">
            <h2 id="social-title" className="text-body-large-18-bold-16">Redes sociais</h2>
            <ul className="flex flex-wrap gap-2">
              {socialLinks.map(({ name, href, Icon }) => (
                <li key={name}>
                  <a href={href} aria-label={name} target="_blank" rel="noreferrer" className="group grid size-[30px] place-items-center rounded-md border border-primary text-primary hover:bg-primary hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {Icon && <Icon size={16} aria-hidden="true" className="interactive-media-scale" />}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="wallets-title" className="grid gap-2">
            <h2 id="wallets-title" className="whitespace-normal text-body-large-18-bold-16 sm:whitespace-nowrap">Carteiras compatíveis</h2>
            <div className="flex flex-wrap items-center justify-center gap-x-1 rounded-md border border-border-soft px-2 py-1 text-center text-tiny-9-bold tracking-[0.1px] uppercase text-primary">
              <span>MetaMask</span><span aria-hidden="true">·</span><span>WalletConnect</span><span aria-hidden="true">·</span><span>Coinbase</span>
            </div>
          </section>
        </div>
      </div>

      <div className="bg-canvas px-5 py-3 text-center">
        <p className="text-body-14-regular-30 text-copy-secondary">© 2026 Kurio. Propriedade digital para todos.</p>
      </div>
    </footer>
  );
}
