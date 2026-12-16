import { labelFor } from '@/features/profile/constants';
import type { SharedInterests } from './scoring';

/** Human sentences explaining why two traders match. */
export function matchReasons(shared: SharedInterests): string[] {
  const reasons: string[] = [];
  if (shared.markets.length) reasons.push(`You both trade ${shared.markets.map(labelFor).join(', ')}`);
  if (shared.strategies.length) reasons.push(`Same style: ${shared.strategies.map(labelFor).join(', ')}`);
  if (shared.complementaryGoals) reasons.push('One of you wants to mentor, the other wants to learn');
  if (shared.goals.length) reasons.push(`Shared goals: ${shared.goals.map(labelFor).join(', ')}`);
  if (shared.availability.length) reasons.push(`Both available ${shared.availability.map(labelFor).join(', ').toLowerCase()}`);
  return reasons;
}
