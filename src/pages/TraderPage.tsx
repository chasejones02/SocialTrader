import { useParams, useSearchParams } from 'react-router';
import { parseRadius } from '@/features/discovery/radius';
import { TraderDetail } from '@/features/discovery/TraderDetail';

export function TraderPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  return <TraderDetail key={id} traderId={id} radiusMiles={parseRadius(params.get('r'))} />;
}
