'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const companies = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'CS'];

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        const settingsMap: Record<string, string> = {};
        data.forEach((setting: { key: string; value: string | null }) => {
          settingsMap[setting.key] = setting.value || '';
        });
        setSettings(settingsMap);
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key: string, value: string) => {
    setSaving(true);
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      });

      if (response.ok) {
        setSettings((prev) => ({ ...prev, [key]: value }));
        alert('Setting saved successfully');
      } else {
        alert('Failed to save setting');
      }
    } catch (error) {
      console.error('Failed to save setting:', error);
      alert('An error occurred');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">System Settings</h1>
        <p className="text-muted-foreground mt-2">
          Configure highlighting thresholds and modes for each company
        </p>
      </div>

      {companies.map((company) => {
        const modeKey = `company_mode_${company}`;
        const thresholdKey = `company_threshold_${company}`;
        const currentMode = settings[modeKey] || 'automatic';
        const currentThreshold = settings[thresholdKey] || '';

        return (
          <Card key={company}>
            <CardHeader>
              <CardTitle>{company} Company</CardTitle>
              <CardDescription>Configure highlighting mode and threshold</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Highlighting Mode</Label>
                <Select
                  value={currentMode}
                  onValueChange={(value) => updateSetting(modeKey, value)}
                  disabled={saving}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="automatic">Automatic (Top 5)</SelectItem>
                    <SelectItem value="manual">Manual (Threshold-based)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {currentMode === 'manual' && (
                <div className="space-y-2">
                  <Label>Working Days Threshold</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={currentThreshold}
                      onChange={(e) => setSettings((prev) => ({ ...prev, [thresholdKey]: e.target.value }))}
                      placeholder="Enter minimum days"
                      min="0"
                    />
                    <Button
                      onClick={() => updateSetting(thresholdKey, currentThreshold)}
                      disabled={saving}
                    >
                      Save
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Individuals with working tenure above this threshold will be highlighted
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

