import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Alert } from './Alert';
import { Avatar } from './Avatar';
import { initialsOf, paletteIndex } from './avatar-utils';
import { Badge } from './Badge';
import { Button, ButtonLink } from './Button';
import { buttonClasses } from './button-classes';
import { ChipGroup } from './ChipGroup';
import { EchoText } from './EchoText';
import { EmptyState } from './EmptyState';
import { SelectField, TextAreaField, TextField } from './Field';
import { Logo } from './Logo';
import { Spinner } from './Spinner';

describe('Button', () => {
  it('renders variants and handles clicks', async () => {
    const onClick = vi.fn();
    render(<Button variant="secondary" onClick={onClick}>Go</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('does not fire when disabled', async () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Go</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('buttonClasses composes variant, size and extra classes', () => {
    expect(buttonClasses('secondary', 'lg', 'x')).toMatch(/uppercase .*border border-ink-900.* h-14 .* x$/);
  });

  it('ButtonLink renders a link', () => {
    render(<MemoryRouter><ButtonLink to="/auth">Join</ButtonLink></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'Join' })).toHaveAttribute('href', '/auth');
  });
});

describe('Field components', () => {
  it('associates labels and shows hints', () => {
    render(<TextField label="City" hint="Where you trade from" />);
    expect(screen.getByLabelText('City')).toHaveAccessibleDescription('Where you trade from');
  });

  it('shows errors and marks the control invalid', () => {
    render(
      <>
        <TextAreaField label="Bio" error="Too long" />
        <SelectField label="Level" error="Required"><option value="">-</option></SelectField>
      </>,
    );
    expect(screen.getByLabelText('Bio')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Level')).toHaveAccessibleDescription('Required');
  });
});

describe('ChipGroup', () => {
  it('toggles values and shows errors', async () => {
    const onToggle = vi.fn();
    render(
      <ChipGroup legend="Markets" options={['a', 'b'] as const} selected={['a']} onToggle={onToggle} labelFor={(v) => v.toUpperCase()} error="Pick one" />,
    );
    expect(screen.getByLabelText('A')).toBeChecked();
    await userEvent.click(screen.getByLabelText('B'));
    expect(onToggle).toHaveBeenCalledWith('b');
    expect(screen.getByText('Pick one')).toBeInTheDocument();
  });
});

describe('Avatar helpers', () => {
  it('builds initials', () => {
    expect(initialsOf('Maya  Chen')).toBe('MC');
    expect(initialsOf('Zed')).toBe('Z');
    expect(initialsOf('   ')).toBe('?');
  });

  it('palette index is stable and in range', () => {
    expect(paletteIndex('abc')).toBe(paletteIndex('abc'));
    expect(paletteIndex('anything', 6)).toBeLessThan(6);
  });

  it('renders initials', () => {
    render(<Avatar name="Maya Chen" seed="u1" />);
    expect(screen.getByText('MC')).toBeInTheDocument();
  });
});

describe('small display components', () => {
  it('renders alert roles by tone', () => {
    render(<><Alert tone="error">Bad</Alert><Alert tone="success">Good</Alert></>);
    expect(screen.getByRole('alert')).toHaveTextContent('Bad');
    expect(screen.getByRole('status')).toHaveTextContent('Good');
  });

  it('renders badge, logo, spinner and empty state', () => {
    render(
      <>
        <Badge tone="solid">Near</Badge>
        <Logo />
        <Spinner label="Finding traders" />
        <EmptyState title="Nobody yet" body="Widen your radius" actions={<button>Widen</button>} />
      </>,
    );
    expect(screen.getByText('Near')).toBeInTheDocument();
    expect(screen.getByText('SocialTrader')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Finding traders');
    expect(screen.getByRole('heading', { name: 'Nobody yet' })).toBeInTheDocument();
  });
});

describe('EchoText', () => {
  it('renders the requested element with echo classes', () => {
    render(<EchoText as="h2">Traders</EchoText>);
    const heading = screen.getByRole('heading', { name: 'Traders' });
    expect(heading).toHaveClass('text-echo', 'animate-echo', 'uppercase');
  });

  it('can be decorative and static', () => {
    const { container } = render(<EchoText aria-hidden animate={false}>Echo</EchoText>);
    const el = container.querySelector('span');
    expect(el).toHaveAttribute('aria-hidden', 'true');
    expect(el).not.toHaveClass('animate-echo');
  });
});
