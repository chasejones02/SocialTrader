import { Link } from 'react-router';
import { PageShell } from './Layout';

export function LandingPage() {
  return (
    <PageShell>
      <section className="space-y-4 py-12 text-center">
        <h1 className="text-4xl font-bold">Find your trading people.</h1>
        <p className="text-lg text-slate-600">
          Discover traders near you, connect with people who trade like you, and build relationships beyond the
          charts.
        </p>
        <Link to="/auth" className="inline-block rounded-md bg-slate-900 px-5 py-2 font-medium text-white">
          Get started
        </Link>
      </section>
    </PageShell>
  );
}
