import { NextRequest, NextResponse } from 'next/server';
import * as jsonStorage from '@/lib/db/json-storage';
import { requireAuth } from '@/lib/auth';
import { z } from 'zod';

const updateSettingSchema = z.object({
  key: z.string(),
  value: z.string(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAuth();
    const searchParams = request.nextUrl.searchParams;
    const key = searchParams.get('key');

    const allSettings = await jsonStorage.readSettings();

    if (key) {
      const setting = allSettings.find((s) => s.key === key);
      return NextResponse.json(setting || null);
    }

    return NextResponse.json(allSettings);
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
    const validatedData = updateSettingSchema.parse(body);

    const allSettings = await jsonStorage.readSettings();
    const index = allSettings.findIndex((s) => s.key === validatedData.key);

    if (index !== -1) {
      const updated = {
        ...allSettings[index],
        value: validatedData.value,
        updatedAt: new Date().toISOString(),
      };
      allSettings[index] = updated;
      await jsonStorage.writeSettings(allSettings);
      return NextResponse.json(updated);
    } else {
      const created = {
        id: crypto.randomUUID(),
        key: validatedData.key,
        value: validatedData.value,
        updatedAt: new Date().toISOString(),
      };
      allSettings.push(created);
      await jsonStorage.writeSettings(allSettings);
      return NextResponse.json(created, { status: 201 });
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

