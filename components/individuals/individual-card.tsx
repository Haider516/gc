import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDisplayDate } from '@/lib/utils/date-helpers';

interface IndividualCardProps {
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

export function IndividualCard({
  serialNumber,
  enrollmentNumber,
  rank,
  fullName,
  company,
  workingTenureDays,
  leaveStatus,
  leaveStartDate,
  leaveEndDate,
  totalLeaveDays,
}: IndividualCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{fullName}</span>
          <Badge variant={leaveStatus === 'Active' ? 'default' : 'secondary'}>
            {leaveStatus}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="font-medium">Rank:</span> {rank}
          </div>
          <div>
            <span className="font-medium">Company:</span> {company}
          </div>
          <div>
            <span className="font-medium">Serial No:</span> {serialNumber}
          </div>
          <div>
            <span className="font-medium">Enrollment:</span> {enrollmentNumber}
          </div>
          <div className="col-span-2">
            <span className="font-medium">Working Tenure:</span>{' '}
            <span className="text-lg font-bold">{workingTenureDays} days</span>
          </div>
          {leaveStatus === 'On Leave' && (
            <>
              <div>
                <span className="font-medium">Leave Start:</span>{' '}
                {leaveStartDate ? formatDisplayDate(leaveStartDate) : 'N/A'}
              </div>
              <div>
                <span className="font-medium">Leave End:</span>{' '}
                {leaveEndDate ? formatDisplayDate(leaveEndDate) : 'N/A'}
              </div>
              <div className="col-span-2">
                <span className="font-medium">Total Leave Days:</span> {totalLeaveDays}
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

