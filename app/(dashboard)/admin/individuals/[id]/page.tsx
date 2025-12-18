'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IndividualForm } from '@/components/individuals/individual-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LeaveForm } from '@/components/leave-management/leave-form';
import { LeaveExtensionForm } from '@/components/leave-management/leave-extension-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface Individual {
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
}

export default function EditIndividualPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [individual, setIndividual] = useState<Individual | null>(null);
  const [loading, setLoading] = useState(true);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [extensionDialogOpen, setExtensionDialogOpen] = useState(false);
  const router = useRouter();
  const [id, setId] = useState<string>('');

  useEffect(() => {
    async function getParams() {
      const resolvedParams = await params;
      setId(resolvedParams.id);
      fetchIndividual(resolvedParams.id);
    }
    getParams();
  }, [params]);

  const fetchIndividual = async (individualId: string) => {
    try {
      const response = await fetch(`/api/individuals/${individualId}`);
      if (response.ok) {
        const data = await response.json();
        setIndividual(data);
      } else {
        alert('Individual not found');
        router.push('/admin/individuals');
      }
    } catch (error) {
      console.error('Failed to fetch individual:', error);
      alert('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: {
    serialNumber: string;
    enrollmentNumber: string;
    rank: string;
    fullName: string;
    company: 'Alpha' | 'Bravo' | 'Charlie' | 'Delta' | 'CS';
  }) => {
    try {
      const response = await fetch(`/api/individuals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        router.push('/admin/individuals');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update individual');
      }
    } catch (error) {
      console.error('Failed to update individual:', error);
      alert('An error occurred');
    }
  };

  const handleLeaveSubmit = async (data: { leaveStartDate: string; leaveEndDate: string }) => {
    if (!individual) return;

    try {
      const response = await fetch('/api/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start',
          individualId: individual.id,
          ...data,
        }),
      });

      if (response.ok) {
        setLeaveDialogOpen(false);
        fetchIndividual(id);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to start leave');
      }
    } catch (error) {
      console.error('Failed to start leave:', error);
      alert('An error occurred');
    }
  };

  const handleEndLeave = async () => {
    if (!individual) return;

    try {
      const response = await fetch('/api/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'end',
          individualId: individual.id,
        }),
      });

      if (response.ok) {
        fetchIndividual(id);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to end leave');
      }
    } catch (error) {
      console.error('Failed to end leave:', error);
      alert('An error occurred');
    }
  };

  const handleExtensionSubmit = async (data: { newEndDate: string; comment?: string }) => {
    if (!individual) return;

    try {
      const response = await fetch('/api/leave/extend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          individualId: individual.id,
          ...data,
        }),
      });

      if (response.ok) {
        setExtensionDialogOpen(false);
        fetchIndividual(id);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to extend leave');
      }
    } catch (error) {
      console.error('Failed to extend leave:', error);
      alert('An error occurred');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!individual) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit Individual</h1>
        <p className="text-muted-foreground mt-2">Update individual information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Individual Information</CardTitle>
          <CardDescription>Update the details for this individual</CardDescription>
        </CardHeader>
        <CardContent>
          <IndividualForm
            defaultValues={{
              serialNumber: individual.serialNumber,
              enrollmentNumber: individual.enrollmentNumber,
              rank: individual.rank,
              fullName: individual.fullName,
              company: individual.company,
            }}
            onSubmit={handleSubmit}
            onCancel={() => router.push('/admin/individuals')}
            submitLabel="Update Individual"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Leave Management</CardTitle>
          <CardDescription>Manage leave for this individual</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm">
              <strong>Status:</strong> {individual.leaveStatus}
            </p>
            <p className="text-sm">
              <strong>Working Tenure:</strong> {individual.workingTenureDays} days
            </p>
            {individual.leaveStatus === 'On Leave' && (
              <>
                <p className="text-sm">
                  <strong>Leave Start:</strong> {individual.leaveStartDate || 'N/A'}
                </p>
                <p className="text-sm">
                  <strong>Leave End:</strong> {individual.leaveEndDate || 'N/A'}
                </p>
                <p className="text-sm">
                  <strong>Total Leave Days:</strong> {individual.totalLeaveDays}
                </p>
              </>
            )}
          </div>
          <div className="flex gap-2">
            {individual.leaveStatus === 'Active' ? (
              <Button onClick={() => setLeaveDialogOpen(true)}>Start Leave</Button>
            ) : (
              <>
                <Button onClick={() => setExtensionDialogOpen(true)}>Extend Leave</Button>
                <Button variant="outline" onClick={handleEndLeave}>
                  End Leave
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={leaveDialogOpen} onOpenChange={setLeaveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Start Leave</DialogTitle>
            <DialogDescription>Set leave dates for {individual.fullName}</DialogDescription>
          </DialogHeader>
          <LeaveForm
            onSubmit={handleLeaveSubmit}
            onCancel={() => setLeaveDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={extensionDialogOpen} onOpenChange={setExtensionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Extend Leave</DialogTitle>
            <DialogDescription>Extend leave for {individual.fullName}</DialogDescription>
          </DialogHeader>
          {individual.leaveEndDate && (
            <LeaveExtensionForm
              currentEndDate={individual.leaveEndDate}
              onSubmit={handleExtensionSubmit}
              onCancel={() => setExtensionDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

