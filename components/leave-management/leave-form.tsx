'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

const leaveFormSchema = z.object({
  leaveStartDate: z.string().min(1, 'Leave start date is required'),
  leaveEndDate: z.string().min(1, 'Leave end date is required'),
}).refine((data) => {
  const start = new Date(data.leaveStartDate);
  const end = new Date(data.leaveEndDate);
  return end >= start;
}, {
  message: 'Leave end date must be after start date',
  path: ['leaveEndDate'],
});

type LeaveFormValues = z.infer<typeof leaveFormSchema>;

interface LeaveFormProps {
  onSubmit: (data: LeaveFormValues) => Promise<void>;
  onCancel?: () => void;
  defaultStartDate?: string;
  defaultEndDate?: string;
}

export function LeaveForm({
  onSubmit,
  onCancel,
  defaultStartDate,
  defaultEndDate,
}: LeaveFormProps) {
  const form = useForm<LeaveFormValues>({
    resolver: zodResolver(leaveFormSchema),
    defaultValues: {
      leaveStartDate: defaultStartDate || '',
      leaveEndDate: defaultEndDate || '',
    },
  });

  const handleSubmit = async (data: LeaveFormValues) => {
    await onSubmit(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="leaveStartDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Leave Start Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="leaveEndDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Leave End Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex gap-2 justify-end">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit">Submit</Button>
        </div>
      </form>
    </Form>
  );
}

