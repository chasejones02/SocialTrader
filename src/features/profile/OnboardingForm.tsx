import { useState, type FormEvent } from 'react';
import { fuzzCoordinates, type Coordinates } from '@/lib/location';
import { toFieldErrors } from '@/lib/validation';
import { saveOnboardingProfile } from './api';
import {
  AVAILABILITY,
  EXPERIENCE_LEVELS,
  GOALS,
  labelFor,
  LOCATION_VISIBILITY,
  MARKETS,
  STRATEGIES,
  type LocationVisibility,
} from './constants';
import { requestBrowserLocation } from './geolocation';
import { onboardingSchema } from './schemas';
import type { Profile } from './types';

type Props = {
  onSaved: (profile: Profile) => void;
};

type ArrayField = 'markets' | 'strategies' | 'goals' | 'availability';

export function OnboardingForm({ onSaved }: Props) {
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [cityLabel, setCityLabel] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [lists, setLists] = useState<Record<ArrayField, string[]>>({
    markets: [],
    strategies: [],
    goals: [],
    availability: [],
  });
  const [openToRemote, setOpenToRemote] = useState(true);
  const [locationVisibility, setLocationVisibility] = useState<LocationVisibility>('approximate');
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggle(field: ArrayField, value: string) {
    setLists((prev) => {
      const current = prev[field];
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      return { ...prev, [field]: next };
    });
  }

  async function handleUseLocation() {
    setLocationMessage('Locating…');
    const result = await requestBrowserLocation();
    if (!result.ok) {
      setLocationMessage(result.error);
      return;
    }
    // Fuzz immediately; the exact position is never stored in state.
    setCoordinates(fuzzCoordinates(result.data));
    setLocationMessage('Approximate location captured (~2 km precision).');
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    const parsed = onboardingSchema.safeParse({
      displayName,
      bio,
      cityLabel,
      experienceLevel,
      ...lists,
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

  const inputClass = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <h1 className="text-2xl font-semibold">Set up your trader profile</h1>

      <label className="block">
        <span className="text-sm font-medium">Display name</span>
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={inputClass} />
        <FieldError message={errors.displayName} />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Short bio (optional)</span>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className={inputClass} />
        <FieldError message={errors.bio} />
      </label>

      <label className="block">
        <span className="text-sm font-medium">City</span>
        <input
          value={cityLabel}
          onChange={(e) => setCityLabel(e.target.value)}
          placeholder="e.g. Austin, TX"
          className={inputClass}
        />
        <FieldError message={errors.cityLabel} />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Experience</span>
        <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} className={inputClass}>
          <option value="">Select…</option>
          {EXPERIENCE_LEVELS.map((v) => (
            <option key={v} value={v}>
              {labelFor(v)}
            </option>
          ))}
        </select>
        <FieldError message={errors.experienceLevel} />
      </label>

      <CheckboxGroup legend="Markets" field="markets" options={MARKETS} selected={lists.markets} onToggle={toggle} error={errors.markets} />
      <CheckboxGroup legend="Trading style" field="strategies" options={STRATEGIES} selected={lists.strategies} onToggle={toggle} error={errors.strategies} />
      <CheckboxGroup legend="What are you looking for?" field="goals" options={GOALS} selected={lists.goals} onToggle={toggle} error={errors.goals} />
      <CheckboxGroup legend="When are you usually available?" field="availability" options={AVAILABILITY} selected={lists.availability} onToggle={toggle} error={errors.availability} />

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Location privacy</legend>
        {LOCATION_VISIBILITY.map((v) => (
          <label key={v} className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="locationVisibility"
              value={v}
              checked={locationVisibility === v}
              onChange={() => setLocationVisibility(v)}
            />
            {labelFor(v)}
          </label>
        ))}
        {locationVisibility !== 'hidden' && (
          <div className="space-y-1">
            <button
              type="button"
              onClick={handleUseLocation}
              className="rounded-md border border-slate-300 px-3 py-1 text-sm"
            >
              Use my approximate location
            </button>
            {locationMessage && <p className="text-sm text-slate-600">{locationMessage}</p>}
          </div>
        )}
        <FieldError message={errors.coordinates} />
      </fieldset>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={openToRemote} onChange={(e) => setOpenToRemote(e.target.checked)} />
        Also match me with traders outside my area
      </label>

      {formError && (
        <p role="alert" className="text-sm text-red-600">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-md bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {submitting ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  );
}

function FieldError({ message }: { message: string | undefined }) {
  if (!message) return null;
  return <span className="text-sm text-red-600">{message}</span>;
}

type CheckboxGroupProps = {
  legend: string;
  field: ArrayField;
  options: readonly string[];
  selected: string[];
  onToggle: (field: ArrayField, value: string) => void;
  error: string | undefined;
};

function CheckboxGroup({ legend, field, options, selected, onToggle, error }: CheckboxGroupProps) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((v) => (
          <label key={v} className="flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1 text-sm">
            <input type="checkbox" checked={selected.includes(v)} onChange={() => onToggle(field, v)} />
            {labelFor(v)}
          </label>
        ))}
      </div>
      <FieldError message={error} />
    </fieldset>
  );
}
