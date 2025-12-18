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
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const leaveExtensionSchema = z.object({
  newEndDate: z.string().min(1, 'New end date is required'),
  comment: z.string().optional(),
}).refine((data) => {
  // This will be validated on the server against current end date
  return true;
});

type LeaveExtensionFormValues = z.infer<typeof leaveExtensionSchema>;

interface LeaveExtensionFormProps {
  currentEndDate: string;
  onSubmit: (data: LeaveExtensionFormValues) => Promise<void>;
  onCancel?: () => void;
}

export function LeaveExtensionForm({
  currentEndDate,
  onSubmit,
  onCancel,
}: LeaveExtensionFormProps) {
  const form = useForm<LeaveExtensionFormValues>({
    resolver: zodResolver(leaveExtensionSchema),
    defaultValues: {
      newEndDate: '',
      comment: '',
    },
  });

  const handleSubmit = async (data: LeaveExtensionFormValues) => {
    await onSubmit(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="text-sm text-muted-foreground">
          Current leave end date: <strong>{currentEndDate}</strong>
        </div>
        <FormField
          control={form.control}
          name="newEndDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>New Leave End Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} min={currentEndDate} />
              </FormControl>
              <FormDescription>
                Must be after the current end date ({currentEndDate})
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="comment"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Additional Comment (Optional)</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder="Add any additional remarks..." />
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
          <Button type="submit">Extend Leave</Button>
        </div>
      </form>
    </Form>
  );
}

