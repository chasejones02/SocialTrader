import { Link } from 'react-router';
import { PageShell } from './Layout';

export function NotFoundPage() {
  return (
    <PageShell>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link to="/" className="mt-4 inline-block underline">
        Go home
      </Link>
    </PageShell>
  );
}
