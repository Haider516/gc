import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { recalculateAllTenures, recalculateIndividualTenure } from '@/lib/utils/tenure-calculator';
import { z } from 'zod';

const recalculateSchema = z.object({
  individualId: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  try {
    await requireAuth();
    const body = await request.json();
    const validatedData = recalculateSchema.parse(body);

    if (validatedData.individualId) {
      await recalculateIndividualTenure(validatedData.individualId);
      return NextResponse.json({ success: true, message: 'Tenure recalculated for individual' });
    } else {
      await recalculateAllTenures();
      return NextResponse.json({ success: true, message: 'All tenures recalculated' });
    }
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

