import { NextRequest, NextResponse } from 'next/server';
import * as jsonStorage from '@/lib/db/json-storage';
import { requireAuth } from '@/lib/auth';
import { z } from 'zod';
import { recalculateIndividualTenure } from '@/lib/utils/tenure-calculator';

const updateIndividualSchema = z.object({
  serialNumber: z.string().min(1).optional(),
  enrollmentNumber: z.string().min(1).optional(),
  rank: z.string().min(1).optional(),
  fullName: z.string().min(1).optional(),
  company: z.enum(['Alpha', 'Bravo', 'Charlie', 'Delta', 'CS']).optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    const allIndividuals = await jsonStorage.readIndividuals();
    const individual = allIndividuals.find((ind) => ind.id === id);

    if (!individual) {
      return NextResponse.json({ error: 'Individual not found' }, { status: 404 });
    }

    return NextResponse.json(individual);
  } catch (error) {
    if (error instanceof Error && error.message === 'redirect') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const validatedData = updateIndividualSchema.parse(body);

    const allIndividuals = await jsonStorage.readIndividuals();
    const index = allIndividuals.findIndex((ind) => ind.id === id);

    if (index === -1) {
      return NextResponse.json({ error: 'Individual not found' }, { status: 404 });
    }

    const updated = {
      ...allIndividuals[index],
      ...validatedData,
      updatedAt: new Date().toISOString(),
    };

    allIndividuals[index] = updated;
    await jsonStorage.writeIndividuals(allIndividuals);

    // Recalculate tenure if individual is active
    if (updated.leaveStatus === 'Active') {
      await recalculateIndividualTenure(id);
    }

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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    const allIndividuals = await jsonStorage.readIndividuals();
    const filtered = allIndividuals.filter((ind) => ind.id !== id);
    await jsonStorage.writeIndividuals(filtered);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'redirect') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

