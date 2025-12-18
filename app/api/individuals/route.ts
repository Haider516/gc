import { NextRequest, NextResponse } from 'next/server';
import * as jsonStorage from '@/lib/db/json-storage';
import { requireAuth } from '@/lib/auth';
import { z } from 'zod';

const individualSchema = z.object({
  serialNumber: z.string().min(1),
  enrollmentNumber: z.string().min(1),
  rank: z.string().min(1),
  fullName: z.string().min(1),
  company: z.enum(['Alpha', 'Bravo', 'Charlie', 'Delta', 'CS']),
});

export async function GET(request: NextRequest) {
  try {
    await requireAuth();
    const searchParams = request.nextUrl.searchParams;
    const company = searchParams.get('company');
    const leaveStatus = searchParams.get('leaveStatus');

    let allIndividuals = await jsonStorage.readIndividuals();
    
    if (company) {
      allIndividuals = allIndividuals.filter((ind) => ind.company === company);
    }
    if (leaveStatus) {
      allIndividuals = allIndividuals.filter((ind) => ind.leaveStatus === leaveStatus);
    }

    return NextResponse.json(allIndividuals);
  } catch (error) {
    if (error instanceof Error && error.message === 'redirect') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();
    const body = await request.json();
    const validatedData = individualSchema.parse(body);

    const today = new Date().toISOString().split('T')[0];
    const allIndividuals = await jsonStorage.readIndividuals();

    const newIndividual: jsonStorage.Individual = {
      id: crypto.randomUUID(),
      ...validatedData,
      workingTenureDays: 0,
      leaveStatus: 'Active',
      leaveStartDate: null,
      leaveEndDate: null,
      totalLeaveDays: 0,
      lastTenureCalculationDate: today,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    allIndividuals.push(newIndividual);
    await jsonStorage.writeIndividuals(allIndividuals);

    return NextResponse.json(newIndividual, { status: 201 });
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

