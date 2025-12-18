import { differenceInDays } from 'date-fns';
import * as jsonStorage from '@/lib/db/json-storage';

export interface TenureCalculationResult {
  workingTenureDays: number;
  lastTenureCalculationDate: Date;
}

/**
 * Calculate working tenure for an individual
 * If status is Active: tenure = current_date - last_tenure_calculation_date
 * If status is On Leave: tenure remains at current value (0 if just started leave)
 */
export function calculateWorkingTenure(
  lastTenureCalculationDate: Date | null,
  leaveStatus: 'Active' | 'On Leave',
  currentTenure: number = 0
): TenureCalculationResult {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (leaveStatus === 'On Leave') {
    // When on leave, tenure doesn't increase
    return {
      workingTenureDays: currentTenure,
      lastTenureCalculationDate: lastTenureCalculationDate || today,
    };
  }

  // When active, calculate days since last calculation
  if (!lastTenureCalculationDate) {
    // If no last calculation date, assume tenure starts from today
    return {
      workingTenureDays: 0,
      lastTenureCalculationDate: today,
    };
  }

  const lastCalc = new Date(lastTenureCalculationDate);
  lastCalc.setHours(0, 0, 0, 0);

  const daysDifference = differenceInDays(today, lastCalc);
  const newTenure = currentTenure + daysDifference;

  return {
    workingTenureDays: Math.max(0, newTenure),
    lastTenureCalculationDate: today,
  };
}

/**
 * Recalculate tenure for all active individuals
 */
export async function recalculateAllTenures(): Promise<void> {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/utils/tenure-calculator.ts:recalculateAllTenures',message:'recalculateAllTenures - entry',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
  // #endregion
  try {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/utils/tenure-calculator.ts:recalculateAllTenures',message:'recalculateAllTenures - before readIndividuals',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    const allIndividuals = await jsonStorage.readIndividuals();
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/utils/tenure-calculator.ts:recalculateAllTenures',message:'recalculateAllTenures - after readIndividuals',data:{count:allIndividuals.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion

    const updated = allIndividuals.map((individual) => {
      if (individual.leaveStatus === 'Active') {
        const result = calculateWorkingTenure(
          individual.lastTenureCalculationDate ? new Date(individual.lastTenureCalculationDate) : null,
          individual.leaveStatus,
          individual.workingTenureDays
        );

        return {
          ...individual,
          workingTenureDays: result.workingTenureDays,
          lastTenureCalculationDate: result.lastTenureCalculationDate.toISOString().split('T')[0],
          updatedAt: new Date().toISOString(),
        };
      }
      return individual;
    });

    await jsonStorage.writeIndividuals(updated);
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/utils/tenure-calculator.ts:recalculateAllTenures',message:'recalculateAllTenures - success',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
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
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/utils/tenure-calculator.ts:recalculateAllTenures',message:'recalculateAllTenures - error',data:errorDetails,timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    throw error;
  }
}

/**
 * Recalculate tenure for a specific individual
 */
export async function recalculateIndividualTenure(individualId: string): Promise<void> {
  const allIndividuals = await jsonStorage.readIndividuals();
  const individual = allIndividuals.find((ind) => ind.id === individualId);

  if (!individual) {
    throw new Error('Individual not found');
  }

  if (individual.leaveStatus === 'Active') {
    const result = calculateWorkingTenure(
      individual.lastTenureCalculationDate ? new Date(individual.lastTenureCalculationDate) : null,
      individual.leaveStatus,
      individual.workingTenureDays
    );

    const updated = allIndividuals.map((ind) =>
      ind.id === individualId
        ? {
            ...ind,
            workingTenureDays: result.workingTenureDays,
            lastTenureCalculationDate: result.lastTenureCalculationDate.toISOString().split('T')[0],
            updatedAt: new Date().toISOString(),
          }
        : ind
    );

    await jsonStorage.writeIndividuals(updated);
  }
}

