import { getCompanyHighlighted } from '@/lib/utils/highlighting';
import { HighlightedList } from '@/components/highlighting/highlighted-list';
import { notFound } from 'next/navigation';
import * as jsonStorage from '@/lib/db/json-storage';

const validCompanies = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'CS'];

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ company: string }>;
}) {
  const { company } = await params;

  if (!validCompanies.includes(company)) {
    notFound();
  }

  // Check if manual mode is enabled for this company
  const allSettings = await jsonStorage.readSettings();
  const modeSetting = allSettings.find((s) => s.key === `company_mode_${company}`);

  const mode = modeSetting?.value === 'manual' ? 'manual' : 'automatic';

  const highlighted = await getCompanyHighlighted(company as any, mode);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{company} Company</h1>
        <p className="text-muted-foreground mt-2">
          {mode === 'automatic'
            ? 'Top 5 individuals with highest working tenure'
            : 'Individuals above configured threshold'}
        </p>
      </div>
      <HighlightedList
        individuals={highlighted}
        title={`${company} Company - Top Individuals`}
        subtitle={
          mode === 'automatic'
            ? 'Top 5 by working tenure'
            : 'Highlighted based on manual threshold'
        }
      />
    </div>
  );
}

