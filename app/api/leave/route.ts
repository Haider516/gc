import { NextRequest, NextResponse } from 'next/server';
import * as jsonStorage from '@/lib/db/json-storage';
import { requireAuth } from '@/lib/auth';
import { z } from 'zod';
import { calculateDaysBetween } from '@/lib/utils/date-helpers';

const startLeaveSchema = z.object({
  individualId: z.string().uuid(),
  leaveStartDate: z.string(),
  leaveEndDate: z.string(),
});

const endLeaveSchema = z.object({
  individualId: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  try {
    await requireAuth();
    const body = await request.json();
    const action = body.action;

    if (action === 'start') {
      const validatedData = startLeaveSchema.parse(body);
      const { individualId, leaveStartDate, leaveEndDate } = validatedData;

      const allIndividuals = await jsonStorage.readIndividuals();
      const index = allIndividuals.findIndex((ind) => ind.id === individualId);

      if (index === -1) {
        return NextResponse.json({ error: 'Individual not found' }, { status: 404 });
      }

      const totalDays = calculateDaysBetween(leaveStartDate, leaveEndDate);

      const updated = {
        ...allIndividuals[index],
        leaveStatus: 'On Leave' as const,
        leaveStartDate,
        leaveEndDate,
        workingTenureDays: 0, // Reset tenure when leave starts
        totalLeaveDays: totalDays,
        updatedAt: new Date().toISOString(),
      };

      allIndividuals[index] = updated;
      await jsonStorage.writeIndividuals(allIndividuals);

      return NextResponse.json(updated);
    }

    if (action === 'end') {
      const validatedData = endLeaveSchema.parse(body);
      const { individualId } = validatedData;

      const allIndividuals = await jsonStorage.readIndividuals();
      const index = allIndividuals.findIndex((ind) => ind.id === individualId);

      if (index === -1) {
        return NextResponse.json({ error: 'Individual not found' }, { status: 404 });
      }

      const individual = allIndividuals[index];

      if (!individual.leaveEndDate) {
        return NextResponse.json({ error: 'Leave end date not set' }, { status: 400 });
      }

      // When leave ends, tenure calculation restarts from leave end date
      const updated = {
        ...individual,
        leaveStatus: 'Active' as const,
        lastTenureCalculationDate: individual.leaveEndDate,
        workingTenureDays: 0, // Reset to 0, will be recalculated from leave end date
        updatedAt: new Date().toISOString(),
      };

      allIndividuals[index] = updated;
      await jsonStorage.writeIndividuals(allIndividuals);

      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    if (error instanceof Error && error.message === 'redirect') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

