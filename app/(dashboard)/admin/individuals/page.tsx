'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IndividualTable } from '@/components/individuals/individual-table';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LeaveForm } from '@/components/leave-management/leave-form';
import { LeaveExtensionForm } from '@/components/leave-management/leave-extension-form';

interface Individual {
  id: string;
  serialNumber: string;
  enrollmentNumber: string;
  rank: string;
  fullName: string;
  company: string;
  workingTenureDays: number;
  leaveStatus: 'Active' | 'On Leave';
  leaveStartDate?: string | null;
  leaveEndDate?: string | null;
  totalLeaveDays: number;
}

export default function IndividualsPage() {
  const [individuals, setIndividuals] = useState<Individual[]>([]);
  const [loading, setLoading] = useState(true);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [extensionDialogOpen, setExtensionDialogOpen] = useState(false);
  const [selectedIndividual, setSelectedIndividual] = useState<Individual | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchIndividuals();
  }, []);

  const fetchIndividuals = async () => {
    try {
      const response = await fetch('/api/individuals');
      if (response.ok) {
        const data = await response.json();
        setIndividuals(data);
      }
    } catch (error) {
      console.error('Failed to fetch individuals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/admin/individuals/${id}`);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this individual?')) {
      return;
    }

    try {
      const response = await fetch(`/api/individuals/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchIndividuals();
      } else {
        alert('Failed to delete individual');
      }
    } catch (error) {
      console.error('Failed to delete individual:', error);
      alert('An error occurred');
    }
  };

  const handleStartLeave = (individual: Individual) => {
    setSelectedIndividual(individual);
    setLeaveDialogOpen(true);
  };

  const handleExtendLeave = (individual: Individual) => {
    if (!individual.leaveEndDate) return;
    setSelectedIndividual(individual);
    setExtensionDialogOpen(true);
  };

  const handleLeaveSubmit = async (data: { leaveStartDate: string; leaveEndDate: string }) => {
    if (!selectedIndividual) return;

    try {
      const response = await fetch('/api/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start',
          individualId: selectedIndividual.id,
          ...data,
        }),
      });

      if (response.ok) {
        setLeaveDialogOpen(false);
        setSelectedIndividual(null);
        fetchIndividuals();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to start leave');
      }
    } catch (error) {
      console.error('Failed to start leave:', error);
      alert('An error occurred');
    }
  };

  const handleEndLeave = async (individualId: string) => {
    try {
      const response = await fetch('/api/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'end',
          individualId,
        }),
      });

      if (response.ok) {
        fetchIndividuals();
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
    if (!selectedIndividual) return;

    try {
      const response = await fetch('/api/leave/extend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          individualId: selectedIndividual.id,
          ...data,
        }),
      });

      if (response.ok) {
        setExtensionDialogOpen(false);
        setSelectedIndividual(null);
        fetchIndividuals();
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manage Individuals</h1>
          <p className="text-muted-foreground mt-2">View and manage all personnel records</p>
        </div>
        <Link href="/admin/individuals/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add New Individual
          </Button>
        </Link>
      </div>

      <IndividualTable
        individuals={individuals}
        onEdit={handleEdit}
        onDelete={handleDelete}
        showActions={true}
      />

      <Dialog open={leaveDialogOpen} onOpenChange={setLeaveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Start Leave</DialogTitle>
            <DialogDescription>
              Set leave dates for {selectedIndividual?.fullName}
            </DialogDescription>
          </DialogHeader>
          <LeaveForm
            onSubmit={handleLeaveSubmit}
            onCancel={() => {
              setLeaveDialogOpen(false);
              setSelectedIndividual(null);
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={extensionDialogOpen} onOpenChange={setExtensionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Extend Leave</DialogTitle>
            <DialogDescription>
              Extend leave for {selectedIndividual?.fullName}
            </DialogDescription>
          </DialogHeader>
          {selectedIndividual?.leaveEndDate && (
            <LeaveExtensionForm
              currentEndDate={selectedIndividual.leaveEndDate}
              onSubmit={handleExtensionSubmit}
              onCancel={() => {
                setExtensionDialogOpen(false);
                setSelectedIndividual(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

