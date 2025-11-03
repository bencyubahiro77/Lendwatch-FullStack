import { useState, useEffect } from 'react';
import type { Loan, Borrower } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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

interface LoanFormData {
  borrower_id: string;
  amount: string;
  due_date: string;
  status: 'pending' | 'active' | 'paid' | 'overdue';
}

interface LoanFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { borrower_id: string; amount: number; due_date?: string; status: 'pending' | 'active' | 'paid' | 'overdue' }) => Promise<void>;
  loan?: Loan | null;
  borrowers: Borrower[];
  loading?: boolean;
}

export function LoanForm({
  open,
  onClose,
  onSubmit,
  loan,
  borrowers,
  loading = false,
}: LoanFormProps) {
  const [formData, setFormData] = useState<LoanFormData>({
    borrower_id: '',
    amount: '',
    due_date: '',
    status: 'pending',
  });
  const [errors, setErrors] = useState<{ borrower_id?: string; amount?: string; due_date?: string }>({});

  useEffect(() => {
    if (loan && open) {
      const borrowerId = loan.borrower_id || (loan.borrower as any)?.id || '';
      setFormData({
        borrower_id: borrowerId,
        amount: loan.amount.toString(),
        due_date: loan.due_date || '',
        status: loan.status,
      });
    } else if (open) {
      setFormData({
        borrower_id: '',
        amount: '',
        due_date: '',
        status: 'pending',
      });
    }
    setErrors({});
  }, [loan, open]);

  const validate = () => {
    const newErrors: { borrower_id?: string; amount?: string; due_date?: string } = {};

    if (!formData.borrower_id) {
      newErrors.borrower_id = 'Borrower is required';
    }

    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    } else if (isNaN(parseFloat(formData.amount)) || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be a positive number';
    }

    if (!formData.due_date) {
      newErrors.due_date = 'Due date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      await onSubmit({
        borrower_id: formData.borrower_id,
        amount: parseFloat(formData.amount),
        due_date: formData.due_date || undefined,
        status: formData.status,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{loan ? 'Edit Loan' : 'Add Loan'}</DialogTitle>
          <DialogDescription>
            {loan ? 'Update loan information' : 'Create a new loan record'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="borrower">
                Borrower <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.borrower_id}
                onValueChange={(value) => {
                  setFormData({ ...formData, borrower_id: value });
                  setErrors({ ...errors, borrower_id: undefined });
                }}
              >
                <SelectTrigger className={errors.borrower_id ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select a borrower">
                    {formData.borrower_id && borrowers.find(b => b.id === formData.borrower_id)?.name}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {borrowers.map((borrower) => (
                    <SelectItem key={borrower.id} value={borrower.id}>
                      {borrower.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.borrower_id && (
                <p className="text-sm text-red-500">{errors.borrower_id}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">
                Amount <span className="text-red-500">*</span>
              </Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="Enter loan amount"
                className={errors.amount ? 'border-red-500' : ''}
              />
              {errors.amount && (
                <p className="text-sm text-red-500">{errors.amount}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="due_date">
                Due Date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="due_date"
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                className={errors.due_date ? 'border-red-500' : ''}
              />
              {errors.due_date && (
                <p className="text-sm text-red-500">{errors.due_date}</p>
              )}
            </div>

            {loan && (
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : loan ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
