import { useState, type FormEvent, type ReactNode } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { SelectField, TextAreaField, TextField } from '@/components/ui/Field';
import { type Coordinates } from '@/lib/location';
import { toFieldErrors } from '@/lib/validation';
import { saveOnboardingProfile } from './api';
import {
  AVAILABILITY,
  EXPERIENCE_LEVELS,
  GOALS,
  labelFor,
  MARKETS,
  STRATEGIES,
  type Availability,
  type Goal,
  type LocationVisibility,
  type Market,
  type Strategy,
} from './constants';
import { LocationPrivacyFields } from './LocationPrivacyFields';
import { onboardingSchema } from './schemas';
import type { Profile } from './types';

type Props = {
  onSaved: (profile: Profile) => void;
};

function toggleIn<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function Section({ step, title, children }: { step: string; title: string; children: ReactNode }) {
  return (
    <section className="space-y-6 border-t border-ink-950 pt-7">
      <h2 className="flex items-baseline gap-3">
        <span className="font-mono text-xs text-ink-400">{step}</span>
        <span className="font-display text-2xl font-bold tracking-display text-ink-950">{title}</span>
      </h2>
      {children}
    </section>
  );
}

export function OnboardingForm({ onSaved }: Props) {
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [cityLabel, setCityLabel] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [markets, setMarkets] = useState<Market[]>([]);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [openToRemote, setOpenToRemote] = useState(true);
  const [locationVisibility, setLocationVisibility] = useState<LocationVisibility>('approximate');
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    const parsed = onboardingSchema.safeParse({
      displayName,
      bio,
      cityLabel,
      experienceLevel,
      markets,
      strategies,
      goals,
      availability,
      openToRemote,
      locationVisibility,
      coordinates,
    });
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSubmitting(true);
    const result = await saveOnboardingProfile(parsed.data);
    setSubmitting(false);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    onSaved(result.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-ink-500">Your trader profile</p>
        <h1 className="mt-6 font-display text-[clamp(2.4rem,7vw,4rem)] font-extrabold uppercase leading-[0.92] tracking-display text-ink-950 text-echo animate-echo">
          How do you trade?
        </h1>
        <p className="mt-5 text-lg text-ink-500">We use this to find traders you'll actually click with. You can change it later.</p>
      </header>

      <Section step="01" title="About you">
        <TextField label="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} error={errors.displayName} autoComplete="nickname" />
        <TextAreaField label="Short bio (optional)" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} error={errors.bio} hint="What you trade, what you're working on." />
        <SelectField label="Experience" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} error={errors.experienceLevel}>
          <option value="">Select…</option>
          {EXPERIENCE_LEVELS.map((v) => (
            <option key={v} value={v}>
              {labelFor(v)}
            </option>
          ))}
        </SelectField>
      </Section>

      <Section step="02" title="How you trade">
        <ChipGroup legend="Markets" options={MARKETS} selected={markets} onToggle={(v) => setMarkets((l) => toggleIn(l, v))} labelFor={labelFor} error={errors.markets} />
        <ChipGroup legend="Trading style" options={STRATEGIES} selected={strategies} onToggle={(v) => setStrategies((l) => toggleIn(l, v))} labelFor={labelFor} error={errors.strategies} />
        <ChipGroup legend="When are you usually available?" options={AVAILABILITY} selected={availability} onToggle={(v) => setAvailability((l) => toggleIn(l, v))} labelFor={labelFor} error={errors.availability} />
      </Section>

      <Section step="03" title="What you're looking for">
        <ChipGroup legend="Goals" options={GOALS} selected={goals} onToggle={(v) => setGoals((l) => toggleIn(l, v))} labelFor={labelFor} error={errors.goals} />
      </Section>

      <Section step="04" title="Where you trade">
        <TextField label="City" value={cityLabel} onChange={(e) => setCityLabel(e.target.value)} placeholder="e.g. Austin, TX" error={errors.cityLabel} autoComplete="address-level2" />
        <LocationPrivacyFields
          visibility={locationVisibility}
          onVisibilityChange={setLocationVisibility}
          onCoordinates={setCoordinates}
          error={errors.coordinates}
        />
        <label className="flex items-start gap-3 border border-line-strong bg-surface p-4 text-sm text-ink-800">
          <input type="checkbox" className="mt-0.5 size-4 accent-ink-900" checked={openToRemote} onChange={(e) => setOpenToRemote(e.target.checked)} />
          Also match me with traders outside my area
        </label>
      </Section>

      {formError && <Alert tone="error">{formError}</Alert>}

      <Button type="submit" size="lg" block disabled={submitting}>
        {submitting ? 'Saving…' : 'Save profile'}
      </Button>
    </form>
  );
}
