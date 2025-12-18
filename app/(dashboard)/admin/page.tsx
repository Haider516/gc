import * as jsonStorage from '@/lib/db/json-storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Users, Settings, Plus } from 'lucide-react';

export default async function AdminDashboardPage() {
  const allIndividuals = await jsonStorage.readIndividuals();
  const activeCount = allIndividuals.filter((i) => i.leaveStatus === 'Active').length;
  const onLeaveCount = allIndividuals.filter((i) => i.leaveStatus === 'On Leave').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-2">Manage personnel and system settings</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Individuals</CardTitle>
            <CardDescription>All personnel in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{allIndividuals.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active</CardTitle>
            <CardDescription>Currently on active duty</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{activeCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>On Leave</CardTitle>
            <CardDescription>Currently on leave</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">{onLeaveCount}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Manage Individuals
            </CardTitle>
            <CardDescription>Add, edit, or remove individual records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Link href="/admin/individuals">
                <Button>View All</Button>
              </Link>
              <Link href="/admin/individuals/new">
                <Button variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              System Settings
            </CardTitle>
            <CardDescription>Configure highlighting thresholds and modes</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/admin/settings">
              <Button>Configure Settings</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

