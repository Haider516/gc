'use client';

import { IndividualCard } from '@/components/individuals/individual-card';
import { Badge } from '@/components/ui/badge';
import type { HighlightedIndividual } from '@/lib/utils/highlighting';

interface HighlightedListProps {
  individuals: HighlightedIndividual[];
  title: string;
  subtitle?: string;
}

export function HighlightedList({ individuals, title, subtitle }: HighlightedListProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
        <Badge variant="outline" className="mt-2">
          {individuals.length} {individuals.length === 1 ? 'individual' : 'individuals'}
        </Badge>
      </div>
      {individuals.length === 0 ? (
        <p className="text-muted-foreground">No individuals to display</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {individuals.map((individual) => (
            <IndividualCard key={individual.id} {...individual} />
          ))}
        </div>
      )}
    </div>
  );
}

