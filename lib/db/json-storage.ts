import { readFile, writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';

const DATA_DIR = join(process.cwd(), 'data');

// Ensure data directory exists
async function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
}

export interface Individual {
  id: string;
  serialNumber: string;
  enrollmentNumber: string;
  rank: string;
  fullName: string;
  company: 'Alpha' | 'Bravo' | 'Charlie' | 'Delta' | 'CS';
  workingTenureDays: number;
  leaveStatus: 'Active' | 'On Leave';
  leaveStartDate?: string | null;
  leaveEndDate?: string | null;
  totalLeaveDays: number;
  lastTenureCalculationDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LeaveExtension {
  id: string;
  individualId: string;
  originalEndDate: string;
  newEndDate: string;
  extensionComment?: string | null;
  createdAt: string;
}

export interface SystemSetting {
  id: string;
  key: string;
  value: string | null;
  updatedAt: string;
}

const INDIVIDUALS_FILE = join(DATA_DIR, 'individuals.json');
const LEAVE_EXTENSIONS_FILE = join(DATA_DIR, 'leave-extensions.json');
const SETTINGS_FILE = join(DATA_DIR, 'settings.json');

// Initialize files if they don't exist
async function initFiles() {
  await ensureDataDir();
  
  if (!existsSync(INDIVIDUALS_FILE)) {
    await writeFile(INDIVIDUALS_FILE, JSON.stringify([], null, 2));
  }
  if (!existsSync(LEAVE_EXTENSIONS_FILE)) {
    await writeFile(LEAVE_EXTENSIONS_FILE, JSON.stringify([], null, 2));
  }
  if (!existsSync(SETTINGS_FILE)) {
    await writeFile(SETTINGS_FILE, JSON.stringify([], null, 2));
  }
}

// Read individuals
export async function readIndividuals(): Promise<Individual[]> {
  await initFiles();
  const data = await readFile(INDIVIDUALS_FILE, 'utf-8');
  return JSON.parse(data);
}

// Write individuals
export async function writeIndividuals(individuals: Individual[]): Promise<void> {
  await initFiles();
  await writeFile(INDIVIDUALS_FILE, JSON.stringify(individuals, null, 2));
}

// Read leave extensions
export async function readLeaveExtensions(): Promise<LeaveExtension[]> {
  await initFiles();
  const data = await readFile(LEAVE_EXTENSIONS_FILE, 'utf-8');
  return JSON.parse(data);
}

// Write leave extensions
export async function writeLeaveExtensions(extensions: LeaveExtension[]): Promise<void> {
  await initFiles();
  await writeFile(LEAVE_EXTENSIONS_FILE, JSON.stringify(extensions, null, 2));
}

// Read settings
export async function readSettings(): Promise<SystemSetting[]> {
  await initFiles();
  const data = await readFile(SETTINGS_FILE, 'utf-8');
  return JSON.parse(data);
}

// Write settings
export async function writeSettings(settings: SystemSetting[]): Promise<void> {
  await initFiles();
  await writeFile(SETTINGS_FILE, JSON.stringify(settings, null, 2));
}

