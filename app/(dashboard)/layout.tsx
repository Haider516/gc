import { requireAuth } from '@/lib/auth';
import { DashboardNav } from '@/components/admin/admin-nav';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/layout.tsx:9',message:'DashboardLayout - entry',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
  // #endregion
  await requireAuth();
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/32ab290b-2b87-44ea-8f14-e5e2ba5e7f55',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/layout.tsx:12',message:'DashboardLayout - auth passed',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
  // #endregion

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />
      <main className="container mx-auto py-6 px-4">{children}</main>
    </div>
  );
}

