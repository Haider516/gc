import * as jsonStorage from '@/lib/db/json-storage';

export type Company = 'Alpha' | 'Bravo' | 'Charlie' | 'Delta' | 'CS';

export interface HighlightedIndividual {
  id: string;
  serialNumber: string;
  enrollmentNumber: string;
  rank: string;
  fullName: string;
  company: Company;
  workingTenureDays: number;
  leaveStatus: 'Active' | 'On Leave';
  leaveStartDate?: string | null;
  leaveEndDate?: string | null;
  totalLeaveDays: number;
}

/**
 * Get top N individuals by working tenure for a specific company
 */
export async function getTopIndividualsByCompany(
  company: Company,
  limit: number = 5
): Promise<HighlightedIndividual[]> {
  const all = await jsonStorage.readIndividuals();
  const filtered = all
    .filter((ind) => ind.company === company)
    .sort((a, b) => b.workingTenureDays - a.workingTenureDays)
    .slice(0, limit)
    .map((ind) => ({
      id: ind.id,
      serialNumber: ind.serialNumber,
      enrollmentNumber: ind.enrollmentNumber,
      rank: ind.rank,
      fullName: ind.fullName,
      company: ind.company,
      workingTenureDays: ind.workingTenureDays,
      leaveStatus: ind.leaveStatus,
      leaveStartDate: ind.leaveStartDate,
      leaveEndDate: ind.leaveEndDate,
      totalLeaveDays: ind.totalLeaveDays,
    }));

  return filtered;
}

/**
 * Get top N individuals by working tenure across all companies (Unit level)
 */
export async function getTopIndividualsUnit(limit: number = 25): Promise<HighlightedIndividual[]> {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/utils/highlighting.ts:getTopIndividualsUnit',message:'getTopIndividualsUnit - before query',data:{limit},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
  // #endregion
  try {
    const all = await jsonStorage.readIndividuals();
    const results = all
      .sort((a, b) => b.workingTenureDays - a.workingTenureDays)
      .slice(0, limit)
      .map((ind) => ({
        id: ind.id,
        serialNumber: ind.serialNumber,
        enrollmentNumber: ind.enrollmentNumber,
        rank: ind.rank,
        fullName: ind.fullName,
        company: ind.company,
        workingTenureDays: ind.workingTenureDays,
        leaveStatus: ind.leaveStatus,
        leaveStartDate: ind.leaveStartDate,
        leaveEndDate: ind.leaveEndDate,
        totalLeaveDays: ind.totalLeaveDays,
      }));
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/utils/highlighting.ts:getTopIndividualsUnit',message:'getTopIndividualsUnit - query success',data:{resultCount:results.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    return results;
  } catch (error) {
    // #region agent log
    const errorDetails = error instanceof Error ? {
      message: error.message,
      name: error.name,
      stack: error.stack?.substring(0, 500),
      cause: (error as any).cause,
      code: (error as any).code,
      severity: (error as any).severity,
    } : { error: 'unknown' };
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/utils/highlighting.ts:getTopIndividualsUnit',message:'getTopIndividualsUnit - query error',data:errorDetails,timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    throw error;
  }
}

/**
 * Get individuals eligible for Officers Leave (≥80 days)
 */
export async function getOfficersLeaveEligible(): Promise<HighlightedIndividual[]> {
  const all = await jsonStorage.readIndividuals();
  const results = all
    .filter((ind) => ind.workingTenureDays >= 80)
    .sort((a, b) => b.workingTenureDays - a.workingTenureDays)
    .map((ind) => ({
      id: ind.id,
      serialNumber: ind.serialNumber,
      enrollmentNumber: ind.enrollmentNumber,
      rank: ind.rank,
      fullName: ind.fullName,
      company: ind.company,
      workingTenureDays: ind.workingTenureDays,
      leaveStatus: ind.leaveStatus,
      leaveStartDate: ind.leaveStartDate,
      leaveEndDate: ind.leaveEndDate,
      totalLeaveDays: ind.totalLeaveDays,
    }));

  return results;
}

/**
 * Get company-level highlighting with manual threshold support
 */
export async function getCompanyHighlighted(
  company: Company,
  mode: 'automatic' | 'manual'
): Promise<HighlightedIndividual[]> {
  if (mode === 'automatic') {
    return getTopIndividualsByCompany(company, 5);
  }

  // Manual mode: get threshold from settings
  const allSettings = await jsonStorage.readSettings();
  const thresholdSetting = allSettings.find((s) => s.key === `company_threshold_${company}`);

  if (!thresholdSetting || !thresholdSetting.value) {
    // Fallback to automatic if no threshold set
    return getTopIndividualsByCompany(company, 5);
  }

  const threshold = parseInt(thresholdSetting.value, 10);
  const all = await jsonStorage.readIndividuals();
  const results = all
    .filter((ind) => ind.company === company && ind.workingTenureDays >= threshold)
    .sort((a, b) => b.workingTenureDays - a.workingTenureDays)
    .map((ind) => ({
      id: ind.id,
      serialNumber: ind.serialNumber,
      enrollmentNumber: ind.enrollmentNumber,
      rank: ind.rank,
      fullName: ind.fullName,
      company: ind.company,
      workingTenureDays: ind.workingTenureDays,
      leaveStatus: ind.leaveStatus,
      leaveStartDate: ind.leaveStartDate,
      leaveEndDate: ind.leaveEndDate,
      totalLeaveDays: ind.totalLeaveDays,
    }));

  return results;
}

