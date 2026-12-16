import { Link } from 'react-router';
import { ButtonLink } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/button-classes';
import { EchoText } from '@/components/ui/EchoText';
import { Logo } from '@/components/ui/Logo';
import { WaitlistForm } from '@/features/waitlist/WaitlistForm';

const NAV = [
  { href: '#how', label: 'How it works' },
  { href: '#privacy', label: 'Privacy' },
  { href: '#waitlist', label: 'Waitlist' },
];

const PILLARS = [
  { title: 'The Discovery', body: 'See traders near you, ranked by the markets you trade, your style, your experience and what you are looking for.' },
  { title: 'The Connection', body: 'Send a short introduction. When they accept, talk privately. No public feed, no noise, no pitches.' },
  { title: 'The Community', body: 'Accountability partners, co-working through the open, journal swaps, and people to meet for coffee.' },
];

const NOT = ['A charting platform', 'A signal service', 'A brokerage', 'A noisy public feed'];
const IS = ['Discovery by location', 'Compatibility, not followers', 'One-to-one connections', 'Local trading communities'];

const PRIVACY = [
  ['01', 'Rounded to 2 km', 'Your location is rounded on your device before it is sent, and rounded again on our servers.'],
  ['02', 'Distance bands only', 'Other traders see "<10 mi". Never a pin, an address, or an exact distance.'],
  ['03', 'Hide anytime', 'Switch to city-only or fully hidden and keep matching with remote traders.'],
  ['04', 'You control contact', 'Only accepted connections can message you. Block and report are always one tap away.'],
] as const;

function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p className={`font-mono text-[11px] uppercase tracking-[0.24em] ${light ? 'text-ink-400' : 'text-ink-500'}`}>{children}</p>
  );
}

export function LandingContent() {
  return (
    <div className="overflow-x-clip bg-paper-soft">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link to="/" aria-label="SocialTrader home">
            <Logo />
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-6">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="hidden text-[13px] uppercase tracking-[0.08em] text-ink-800 hover:text-ink-500 md:inline">
                {n.label}
              </a>
            ))}
            <Link to="/auth" className="whitespace-nowrap px-3 text-[13px] uppercase tracking-[0.08em] text-ink-800 hover:text-ink-500">
              Sign in
            </Link>
            <ButtonLink to="/auth" variant="pill" size="sm">
              Join
            </ButtonLink>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative bg-paper">
        <div className="mx-auto flex min-h-[min(calc(100svh-72px),880px)] max-w-7xl flex-col items-center justify-center px-5 pb-20 pt-16 text-center sm:px-8">
          <Eyebrow>The social network for independent traders</Eyebrow>
          <EchoText aria-hidden className="mt-10 text-[clamp(2.5rem,11.5vw,10rem)] text-ink-950">
            Traders
          </EchoText>
          <h1 className="mt-10 max-w-3xl animate-rise font-display text-[clamp(1.8rem,4.4vw,3.4rem)] font-semibold leading-[1.05] tracking-display text-ink-900 [animation-delay:250ms]">
            Find your <span className="font-serif font-normal italic text-ink-500">trading</span> people.
          </h1>
          <p className="mt-6 max-w-xl animate-rise text-lg leading-relaxed text-ink-500 [animation-delay:350ms]">
            Discover traders near you, connect with people who trade like you, and build relationships beyond the charts.
          </p>
          <div className="mt-10 flex animate-rise flex-wrap justify-center gap-3 [animation-delay:450ms]">
            <ButtonLink to="/auth" size="lg">
              Find traders near me
            </ButtonLink>
            <a href="#how" className={buttonClasses('secondary', 'lg')}>
              How it works
            </a>
          </div>
        </div>
      </section>

      {/* Manifesto */}
      <section id="how" className="relative scroll-mt-20">
        <div aria-hidden="true" className="pointer-events-none absolute -left-48 top-40 size-96 rounded-full border border-line" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-64 bottom-10 size-[520px] rounded-full border border-line" />
        <div className="mx-auto h-24 w-px bg-line-strong" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl px-5 pb-24 pt-10 text-center sm:px-8 lg:pb-32">
          <span aria-hidden="true" className="font-display text-6xl font-extrabold leading-none text-ink-200">”</span>
          <blockquote className="mt-4 font-display text-[clamp(1.75rem,4.6vw,3.6rem)] font-medium leading-[1.08] tracking-display text-ink-900">
            “Trading is a solo sport.
            <br />
            It doesn’t have to be a <span className="font-serif font-normal italic text-ink-400">lonely</span> one.”
          </blockquote>
          <div className="mt-20 grid gap-10 border-t border-line pt-14 text-left md:grid-cols-3 md:gap-12">
            {PILLARS.map((p, i) => (
              <div key={p.title} className="animate-rise" style={{ animationDelay: `${i * 90}ms` }}>
                <h2 className="font-display text-xl font-bold tracking-display text-ink-950">{p.title}</h2>
                <p className="mt-4 leading-relaxed text-ink-500">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Not / Is */}
      <section className="border-y border-line bg-paper">
        <div className="mx-auto grid max-w-7xl md:grid-cols-2">
          <div className="border-b border-line px-5 py-16 sm:px-8 md:border-b-0 md:border-r lg:py-24">
            <Eyebrow>We are not</Eyebrow>
            <ul className="mt-8 space-y-3">
              {NOT.map((t) => (
                <li key={t} className="font-display text-[clamp(1.5rem,3vw,2.4rem)] font-semibold leading-tight tracking-display text-ink-300 line-through decoration-2">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="px-5 py-16 sm:px-8 lg:py-24">
            <Eyebrow>We are</Eyebrow>
            <ul className="mt-8 space-y-3">
              {IS.map((t) => (
                <li key={t} className="font-display text-[clamp(1.5rem,3vw,2.4rem)] font-bold leading-tight tracking-display text-ink-950">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Privacy */}
      <section id="privacy" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-8 lg:py-32">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div>
            <Eyebrow>Privacy by design</Eyebrow>
            <h2 className="mt-6 font-display text-[clamp(2rem,4.5vw,3.6rem)] font-bold leading-[1.02] tracking-display text-ink-950">
              Close enough to meet. Never close enough to <span className="font-serif font-normal italic text-ink-400">find</span>.
            </h2>
          </div>
          <ol className="border-t border-ink-900">
            {PRIVACY.map(([n, title, body]) => (
              <li key={n} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-line py-7">
                <span className="font-mono text-xs text-ink-400">{n}</span>
                <div>
                  <h3 className="font-display text-lg font-bold tracking-display text-ink-950">{title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-500">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Waitlist CTA (dark) */}
      <section
        id="waitlist"
        className="on-dark scroll-mt-20 bg-ink-900 bg-[radial-gradient(ellipse_at_center,rgb(255_255_255/0.07),transparent_65%)] text-paper"
      >
        <div className="mx-auto max-w-4xl px-5 py-24 text-center sm:px-8 lg:py-32">
          <Eyebrow light>Launching city by city</Eyebrow>
          <h2 className="mt-6 font-display text-[clamp(2.4rem,7vw,5rem)] font-extrabold leading-[0.95] tracking-display">
            Is your city
            <br />
            <span className="font-serif font-normal italic text-ink-400">next</span>?
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-ink-400">
            We open cities once enough traders are waiting, so nobody signs up to an empty map. Tell us where you trade.
          </p>
          <div className="mt-12 text-left">
            <WaitlistForm />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ink-700 bg-ink-950 text-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo inverse />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-400">
              Helping independent traders find, connect with, and build lasting relationships with traders near them.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xs font-extrabold uppercase tracking-[0.12em]">Explore</h2>
            <ul className="mt-5 space-y-3 text-sm text-ink-400">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="hover:text-paper">{n.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-xs font-extrabold uppercase tracking-[0.12em]">Account</h2>
            <ul className="mt-5 space-y-3 text-sm text-ink-400">
              <li><Link to="/auth" className="hover:text-paper">Sign in</Link></li>
              <li><Link to="/auth" className="hover:text-paper">Create an account</Link></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-ink-800 px-5 py-6 text-xs text-ink-500 sm:flex-row sm:justify-between sm:px-8">
          <p>SocialTrader is a networking platform. Nothing on SocialTrader is financial advice.</p>
          <p>© {new Date().getFullYear()} SocialTrader</p>
        </div>
      </footer>
    </div>
  );
}
