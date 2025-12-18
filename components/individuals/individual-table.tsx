'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatDisplayDate } from '@/lib/utils/date-helpers';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';

interface Individual {
  id: string;
  serialNumber: string;
  enrollmentNumber: string;
  rank: string;
  fullName: string;
  company: string;
  workingTenureDays: number;
  leaveStatus: 'Active' | 'On Leave';
  leaveStartDate?: string | null;
  leaveEndDate?: string | null;
  totalLeaveDays: number;
}

interface IndividualTableProps {
  individuals: Individual[];
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  showActions?: boolean;
}

export function IndividualTable({
  individuals,
  onEdit,
  onDelete,
  showActions = false,
}: IndividualTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Serial No</TableHead>
            <TableHead>Enrollment</TableHead>
            <TableHead>Rank</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Tenure (Days)</TableHead>
            <TableHead>Status</TableHead>
            {showActions && <TableHead>Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {individuals.length === 0 ? (
            <TableRow>
              <TableCell colSpan={showActions ? 8 : 7} className="text-center text-muted-foreground">
                No individuals found
              </TableCell>
            </TableRow>
          ) : (
            individuals.map((individual) => (
              <TableRow key={individual.id}>
                <TableCell>{individual.serialNumber}</TableCell>
                <TableCell>{individual.enrollmentNumber}</TableCell>
                <TableCell>{individual.rank}</TableCell>
                <TableCell className="font-medium">{individual.fullName}</TableCell>
                <TableCell>{individual.company}</TableCell>
                <TableCell>
                  <span className="font-semibold">{individual.workingTenureDays}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={individual.leaveStatus === 'Active' ? 'default' : 'secondary'}>
                    {individual.leaveStatus}
                  </Badge>
                </TableCell>
                {showActions && (
                  <TableCell>
                    <div className="flex gap-2">
                      {onEdit && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(individual.id)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                      {onDelete && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDelete(individual.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

