import { NextRequest, NextResponse } from 'next/server';
import * as jsonStorage from '@/lib/db/json-storage';
import { requireAuth } from '@/lib/auth';
import { z } from 'zod';
import { calculateDaysBetween, formatDisplayDate } from '@/lib/utils/date-helpers';

const extendLeaveSchema = z.object({
  individualId: z.string().uuid(),
  newEndDate: z.string(),
  comment: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    await requireAuth();
    const body = await request.json();
    const validatedData = extendLeaveSchema.parse(body);
    const { individualId, newEndDate, comment } = validatedData;

    const allIndividuals = await jsonStorage.readIndividuals();
    const index = allIndividuals.findIndex((ind) => ind.id === individualId);

    if (index === -1) {
      return NextResponse.json({ error: 'Individual not found' }, { status: 404 });
    }

    const individual = allIndividuals[index];

    if (!individual.leaveEndDate) {
      return NextResponse.json({ error: 'No active leave to extend' }, { status: 400 });
    }

    const originalEndDate = individual.leaveEndDate;
    const additionalDays = calculateDaysBetween(originalEndDate, newEndDate);

    if (additionalDays <= 0) {
      return NextResponse.json({ error: 'New end date must be after current end date' }, { status: 400 });
    }

    // Generate auto-comment
    const autoComment = `Leave extended from ${formatDisplayDate(originalEndDate)} to ${formatDisplayDate(newEndDate)}.`;
    const finalComment = comment ? `${autoComment} ${comment}` : autoComment;

    // Update individual's leave end date and total leave days
    const updated = {
      ...individual,
      leaveEndDate: newEndDate,
      totalLeaveDays: individual.totalLeaveDays + additionalDays,
      updatedAt: new Date().toISOString(),
    };

    allIndividuals[index] = updated;
    await jsonStorage.writeIndividuals(allIndividuals);

    // Create leave extension record
    const allExtensions = await jsonStorage.readLeaveExtensions();
    allExtensions.push({
      id: crypto.randomUUID(),
      individualId,
      originalEndDate,
      newEndDate,
      extensionComment: finalComment,
      createdAt: new Date().toISOString(),
    });
    await jsonStorage.writeLeaveExtensions(allExtensions);

    return NextResponse.json(updated);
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

