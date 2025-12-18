import { getOfficersLeaveEligible } from '@/lib/utils/highlighting';
import { IndividualTable } from '@/components/individuals/individual-table';
import { recalculateAllTenures } from '@/lib/utils/tenure-calculator';

export default async function OfficersLeavePage() {
  // Recalculate tenures on page load
  await recalculateAllTenures();
  
  const eligible = await getOfficersLeaveEligible();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Officers Leave Section</h1>
        <p className="text-muted-foreground mt-2">
          Individuals with working tenure ≥ 80 days (2 months 20 days)
        </p>
      </div>
      <IndividualTable individuals={eligible} />
    </div>
  );
}

