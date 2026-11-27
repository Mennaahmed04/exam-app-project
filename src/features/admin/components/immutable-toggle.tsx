'use client';

import { useState, useTransition } from 'react';
import { Ban } from 'lucide-react';
import { toast } from 'sonner';

import { setContentImmutable } from '@/features/admin/immutability.actions';
import { Button } from '@/shared/components/ui/button';

type Resource = 'diplomas' | 'exams';

type Props = {
  resource: Resource;
  id: string;
  initialImmutable: boolean;
  canToggle: boolean;
};

const PERMISSION_MESSAGE = 'Only super admins are allowed to toggle the immutability';
const UPDATE_FAILED_MESSAGE = 'Could not update immutability';

// Singular names used in the accessible label
const RESOURCE_NAMES: Record<Resource, string> = {
  diplomas: 'diploma',
  exams: 'exam',
};

export default function ImmutableToggle({ resource, id, initialImmutable, canToggle }: Props) {
  const [immutable, setImmutable] = useState(initialImmutable);
  const [pending, startTransition] = useTransition();

  // Send the new value to the server, and update the UI only if it succeeds
  const handleToggle = () => {
    const nextImmutable = !immutable;

    startTransition(async () => {
      try {
        await setContentImmutable(resource, id, nextImmutable);
        setImmutable(nextImmutable);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : UPDATE_FAILED_MESSAGE);
      }
    });
  };

  // Button text: shows the current state, or "Saving..." while the request runs
  const label = pending ? 'Saving...' : immutable ? 'Immutable' : 'Mutable';

  const button = (
    <Button
      type="button"
      disabled={!canToggle || pending}
      onClick={handleToggle}
      className="gap-2.5 rounded-none bg-gray-200 p-4 text-gray-800"
      aria-label={`Set ${RESOURCE_NAMES[resource]} ${immutable ? 'mutable' : 'immutable'}`}
    >
      <Ban /> {label}
    </Button>
  );

  if (canToggle) return button;

  // A disabled button doesn't show a tooltip, so the wrapper shows the reason
  return (
    <span className="inline-flex cursor-not-allowed" title={PERMISSION_MESSAGE}>
      {button}
    </span>
  );
}