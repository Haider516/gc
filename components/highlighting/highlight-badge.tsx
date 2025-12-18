import { Badge } from '@/components/ui/badge';

interface HighlightBadgeProps {
  workingTenureDays: number;
  threshold?: number;
}

export function HighlightBadge({ workingTenureDays, threshold }: HighlightBadgeProps) {
  if (threshold && workingTenureDays >= threshold) {
    return (
      <Badge variant="default" className="bg-yellow-500 hover:bg-yellow-600">
        Highlighted
      </Badge>
    );
  }
  return null;
}

