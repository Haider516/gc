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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const individualSchema = z.object({
  serialNumber: z.string().min(1, 'Serial number is required'),
  enrollmentNumber: z.string().min(1, 'Enrollment number is required'),
  rank: z.string().min(1, 'Rank is required'),
  fullName: z.string().min(1, 'Full name is required'),
  company: z.enum(['Alpha', 'Bravo', 'Charlie', 'Delta', 'CS']),
});

type IndividualFormValues = z.infer<typeof individualSchema>;

interface IndividualFormProps {
  defaultValues?: Partial<IndividualFormValues>;
  onSubmit: (data: IndividualFormValues) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

export function IndividualForm({
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel = 'Submit',
}: IndividualFormProps) {
  const form = useForm<IndividualFormValues>({
    resolver: zodResolver(individualSchema),
    defaultValues: defaultValues || {
      serialNumber: '',
      enrollmentNumber: '',
      rank: '',
      fullName: '',
      company: 'Alpha',
    },
  });

  const handleSubmit = async (data: IndividualFormValues) => {
    await onSubmit(data);
    form.reset();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="serialNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Serial Number</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="enrollmentNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Enrollment Number</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="rank"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Rank</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="company"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Company</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a company" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Alpha">Alpha</SelectItem>
                  <SelectItem value="Bravo">Bravo</SelectItem>
                  <SelectItem value="Charlie">Charlie</SelectItem>
                  <SelectItem value="Delta">Delta</SelectItem>
                  <SelectItem value="CS">CS</SelectItem>
                </SelectContent>
              </Select>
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
          <Button type="submit">{submitLabel}</Button>
        </div>
      </form>
    </Form>
  );
}

