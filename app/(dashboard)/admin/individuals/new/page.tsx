'use client';

import { useRouter } from 'next/navigation';
import { IndividualForm } from '@/components/individuals/individual-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function NewIndividualPage() {
  const router = useRouter();

  const handleSubmit = async (data: {
    serialNumber: string;
    enrollmentNumber: string;
    rank: string;
    fullName: string;
    company: 'Alpha' | 'Bravo' | 'Charlie' | 'Delta' | 'CS';
  }) => {
    try {
      const response = await fetch('/api/individuals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        router.push('/admin/individuals');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to create individual');
      }
    } catch (error) {
      console.error('Failed to create individual:', error);
      alert('An error occurred');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Add New Individual</h1>
        <p className="text-muted-foreground mt-2">Create a new personnel record</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Individual Information</CardTitle>
          <CardDescription>Enter the details for the new individual</CardDescription>
        </CardHeader>
        <CardContent>
          <IndividualForm
            onSubmit={handleSubmit}
            onCancel={() => router.push('/admin/individuals')}
            submitLabel="Create Individual"
          />
        </CardContent>
      </Card>
    </div>
  );
}

