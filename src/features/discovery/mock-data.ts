/**
 * ⚠️ MOCK DATA: fictional traders for development and demos only.
 * Used only when the data source is "mock" (see src/lib/env.ts → resolveDataSource).
 * Never shipped as real users; the UI shows a "Demo data" banner whenever this is in use.
 * Distances are fixed, fake values relative to whoever is viewing.
 */
import type { LocationVisibility } from '@/features/profile/constants';
import type { MatchProfile } from './types';

export type MockTrader = MatchProfile & {
  id: string;
  displayName: string;
  bio: string;
  cityLabel: string;
  /** Fake distance from the viewer in miles; null = no location shared. */
  distanceMiles: number | null;
  locationVisibility: LocationVisibility;
  openToRemote: boolean;
};

export const MOCK_TRADERS: readonly MockTrader[] = [
  { id: 'mock-01', displayName: 'Maya Chen', bio: 'Swing trading semis and AI names. Journals every trade, looking for a weekly review partner.', cityLabel: 'Austin, TX', experienceLevel: 'intermediate', markets: ['stocks', 'options'], strategies: ['swing_trading', 'position_trading'], goals: ['accountability_partner', 'share_ideas'], availability: ['premarket', 'after_hours'], distanceMiles: 2.1, locationVisibility: 'approximate', openToRemote: true },
  { id: 'mock-02', displayName: 'Darius Okafor', bio: 'Former prop desk, now independent. Happy to mentor newer futures traders on risk management.', cityLabel: 'Austin, TX', experienceLevel: 'professional', markets: ['futures', 'options'], strategies: ['day_trading', 'scalping'], goals: ['mentor_others', 'coworking'], availability: ['premarket', 'market_hours'], distanceMiles: 4.6, locationVisibility: 'approximate', openToRemote: false },
  { id: 'mock-03', displayName: 'Priya Natarajan', bio: 'Options income on index ETFs. Building a small local study group.', cityLabel: 'Round Rock, TX', experienceLevel: 'advanced', markets: ['options', 'etfs'], strategies: ['options_income', 'long_term_investing'], goals: ['local_meetups', 'share_ideas'], availability: ['after_hours', 'weekends'], distanceMiles: 8.9, locationVisibility: 'approximate', openToRemote: true },
  { id: 'mock-04', displayName: 'Jake Morrison', bio: 'Six months in. Paper trading, learning price action. Want someone to keep me honest.', cityLabel: 'Austin, TX', experienceLevel: 'beginner', markets: ['stocks'], strategies: ['day_trading'], goals: ['learn_from_others', 'accountability_partner'], availability: ['market_hours'], distanceMiles: 3.3, locationVisibility: 'approximate', openToRemote: true },
  { id: 'mock-05', displayName: 'Sofia Alvarez', bio: 'Crypto since 2017, now mostly systematic. Python + backtesting nerd.', cityLabel: 'Austin, TX', experienceLevel: 'advanced', markets: ['crypto', 'futures'], strategies: ['algorithmic', 'swing_trading'], goals: ['share_ideas', 'coworking'], availability: ['after_hours', 'weekends'], distanceMiles: 6.2, locationVisibility: 'city', openToRemote: true },
  { id: 'mock-06', displayName: 'Marcus Webb', bio: 'Value investor who trades around core positions. Coffee and 10-Ks.', cityLabel: 'Georgetown, TX', experienceLevel: 'advanced', markets: ['stocks', 'bonds'], strategies: ['value', 'long_term_investing'], goals: ['local_meetups', 'mentor_others'], availability: ['weekends'], distanceMiles: 21.4, locationVisibility: 'approximate', openToRemote: false },
  { id: 'mock-07', displayName: 'Lena Fischer', bio: 'Forex London session. Looking for a co-working buddy for the early open.', cityLabel: 'San Marcos, TX', experienceLevel: 'intermediate', markets: ['forex', 'commodities'], strategies: ['day_trading', 'swing_trading'], goals: ['coworking', 'accountability_partner'], availability: ['premarket'], distanceMiles: 23.8, locationVisibility: 'approximate', openToRemote: true },
  { id: 'mock-08', displayName: 'Andre Thompson', bio: 'Momentum + earnings plays. Runs a small Discord, wants real-life trader friends.', cityLabel: 'Austin, TX', experienceLevel: 'intermediate', markets: ['stocks', 'options'], strategies: ['swing_trading', 'day_trading'], goals: ['local_meetups', 'share_ideas'], availability: ['market_hours', 'after_hours'], distanceMiles: 1.4, locationVisibility: 'approximate', openToRemote: true },
  { id: 'mock-09', displayName: 'Hannah Kim', bio: 'CPA by day, theta gang by night. Learning to size positions properly.', cityLabel: 'Pflugerville, TX', experienceLevel: 'beginner', markets: ['options', 'etfs'], strategies: ['options_income'], goals: ['learn_from_others'], availability: ['after_hours'], distanceMiles: 12.7, locationVisibility: 'approximate', openToRemote: true },
  { id: 'mock-10', displayName: 'Tomás Rivera', bio: 'Ag futures and energy. Ex-grain merchandiser.', cityLabel: 'Waco, TX', experienceLevel: 'professional', markets: ['futures', 'commodities'], strategies: ['position_trading', 'swing_trading'], goals: ['mentor_others', 'share_ideas'], availability: ['premarket', 'market_hours'], distanceMiles: 46.0, locationVisibility: 'approximate', openToRemote: true },
  { id: 'mock-11', displayName: 'Grace Liu', bio: 'Quant-curious swing trader. Weekly review partner wanted, will share my journal template.', cityLabel: 'Denver, CO', experienceLevel: 'intermediate', markets: ['stocks', 'options'], strategies: ['swing_trading'], goals: ['accountability_partner', 'learn_from_others'], availability: ['premarket', 'after_hours'], distanceMiles: null, locationVisibility: 'hidden', openToRemote: true },
  { id: 'mock-12', displayName: 'Ben Adeyemi', bio: 'Full-time futures. Streams my morning prep, open to co-working calls.', cityLabel: 'Atlanta, GA', experienceLevel: 'advanced', markets: ['futures'], strategies: ['day_trading', 'scalping'], goals: ['coworking', 'mentor_others'], availability: ['premarket', 'market_hours'], distanceMiles: 820, locationVisibility: 'approximate', openToRemote: true },
  { id: 'mock-13', displayName: 'Olivia Martin', bio: 'Dividend growth + covered calls. Slow and steady.', cityLabel: 'Chicago, IL', experienceLevel: 'advanced', markets: ['stocks', 'options', 'etfs'], strategies: ['options_income', 'long_term_investing'], goals: ['share_ideas', 'mentor_others'], availability: ['weekends'], distanceMiles: 980, locationVisibility: 'approximate', openToRemote: true },
  { id: 'mock-14', displayName: 'Ravi Shah', bio: 'Building an algo for mean reversion on ETFs. Looking for a code-review buddy.', cityLabel: 'Seattle, WA', experienceLevel: 'intermediate', markets: ['etfs', 'stocks'], strategies: ['algorithmic'], goals: ['coworking', 'share_ideas'], availability: ['after_hours', 'weekends'], distanceMiles: null, locationVisibility: 'hidden', openToRemote: true },
  { id: 'mock-15', displayName: 'Chloe Dubois', bio: 'Crypto + FX. Night owl, trades the Asia session.', cityLabel: 'Miami, FL', experienceLevel: 'intermediate', markets: ['crypto', 'forex'], strategies: ['swing_trading', 'day_trading'], goals: ['accountability_partner'], availability: ['after_hours'], distanceMiles: 1100, locationVisibility: 'city', openToRemote: true },
  { id: 'mock-16', displayName: 'Sam Patel', bio: 'Just getting started with stocks. Would love a mentor.', cityLabel: 'Austin, TX', experienceLevel: 'beginner', markets: ['stocks', 'etfs'], strategies: ['long_term_investing', 'swing_trading'], goals: ['learn_from_others', 'local_meetups'], availability: ['weekends'], distanceMiles: 5.8, locationVisibility: 'approximate', openToRemote: false },
];
