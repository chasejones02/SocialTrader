/**
 * Allowed profile option values. These MUST match the CHECK constraints in
 * supabase/migrations/*_profiles.sql. Change both together (see AGENTS.md).
 */
export const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'advanced', 'professional'] as const;
export const MARKETS = ['stocks', 'options', 'futures', 'forex', 'crypto', 'etfs', 'commodities', 'bonds'] as const;
export const STRATEGIES = [
  'day_trading',
  'swing_trading',
  'scalping',
  'position_trading',
  'long_term_investing',
  'options_income',
  'algorithmic',
  'value',
] as const;
export const GOALS = [
  'accountability_partner',
  'learn_from_others',
  'mentor_others',
  'coworking',
  'local_meetups',
  'share_ideas',
] as const;
export const AVAILABILITY = ['premarket', 'market_hours', 'after_hours', 'weekends'] as const;
export const LOCATION_VISIBILITY = ['approximate', 'city', 'hidden'] as const;

export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];
export type Market = (typeof MARKETS)[number];
export type Strategy = (typeof STRATEGIES)[number];
export type Goal = (typeof GOALS)[number];
export type Availability = (typeof AVAILABILITY)[number];
export type LocationVisibility = (typeof LOCATION_VISIBILITY)[number];

export const LABELS: Record<string, string> = {
  beginner: 'Beginner (< 1 yr)',
  intermediate: 'Intermediate (1–3 yrs)',
  advanced: 'Advanced (3+ yrs)',
  professional: 'Professional',
  stocks: 'Stocks',
  options: 'Options',
  futures: 'Futures',
  forex: 'Forex',
  crypto: 'Crypto',
  etfs: 'ETFs',
  commodities: 'Commodities',
  bonds: 'Bonds',
  day_trading: 'Day trading',
  swing_trading: 'Swing trading',
  scalping: 'Scalping',
  position_trading: 'Position trading',
  long_term_investing: 'Long-term investing',
  options_income: 'Options income',
  algorithmic: 'Algorithmic',
  value: 'Value',
  accountability_partner: 'Find an accountability partner',
  learn_from_others: 'Learn from others',
  mentor_others: 'Mentor others',
  coworking: 'Co-work during sessions',
  local_meetups: 'Local meetups',
  share_ideas: 'Share ideas',
  premarket: 'Pre-market',
  market_hours: 'Market hours',
  after_hours: 'After hours',
  weekends: 'Weekends',
  approximate: 'Show approximate distance (~2 km precision)',
  city: 'Show my city only',
  hidden: 'Hide my location (remote matches only)',
};

export function labelFor(value: string): string {
  return LABELS[value] ?? value;
}
