import { getTopIndividualsUnit, type HighlightedIndividual } from '@/lib/utils/highlighting';
import { HighlightedList } from '@/components/highlighting/highlighted-list';
import { recalculateAllTenures } from '@/lib/utils/tenure-calculator';

export default async function UnitOverviewPage() {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/page.tsx:5',message:'UnitOverviewPage - entry',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
  // #endregion
  // Recalculate tenures on page load
  try {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/page.tsx:8',message:'UnitOverviewPage - before recalculateAllTenures',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    await recalculateAllTenures();
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/page.tsx:11',message:'UnitOverviewPage - after recalculateAllTenures',data:{success:true},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
  } catch (error) {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/page.tsx:14',message:'UnitOverviewPage - recalculateAllTenures error',data:{error:error instanceof Error?error.message:'unknown',errorName:error instanceof Error?error.name:'unknown'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
  }
  
  let topIndividuals: HighlightedIndividual[] = [];
  let dbError: string | null = null;
  try {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/page.tsx:20',message:'UnitOverviewPage - before getTopIndividualsUnit',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    topIndividuals = await getTopIndividualsUnit(25);
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/page.tsx:23',message:'UnitOverviewPage - after getTopIndividualsUnit',data:{count:topIndividuals.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
  } catch (error) {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/page.tsx:26',message:'UnitOverviewPage - getTopIndividualsUnit error',data:{error:error instanceof Error?error.message:'unknown',errorName:error instanceof Error?error.name:'unknown'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    if (errorMessage.includes('CONNECT_TIMEOUT') || errorMessage.includes('ETIMEDOUT') || errorMessage.includes('Failed query')) {
      dbError = 'Database connection timeout. Please check your network connection and ensure the database is accessible.';
    } else {
      dbError = `Database error: ${errorMessage}`;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Unit Overview</h1>
        <p className="text-muted-foreground mt-2">
          Top 25 individuals across all companies with highest working tenure
        </p>
      </div>
      {dbError ? (
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
          <h3 className="font-semibold text-destructive mb-2">Database Connection Error</h3>
          <p className="text-sm text-muted-foreground">{dbError}</p>
          <p className="text-sm text-muted-foreground mt-2">
            Please ensure:
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li>Your network connection is active</li>
              <li>The Supabase database is accessible</li>
              <li>Firewall allows connections to Supabase</li>
              <li>Database migration has been completed</li>
            </ul>
          </p>
        </div>
      ) : (
        <HighlightedList
          individuals={topIndividuals}
          title="Top 25 - Unit Level"
          subtitle="Individuals with highest working tenure across all companies"
        />
      )}
    </div>
  );
}

