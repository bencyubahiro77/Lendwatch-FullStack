import { useEffect } from 'react';
import type { LoanFormProps, LoanStatus } from '@/types';
import { GenericFormDialog } from '@/components/shared/GenericFormDialog';
import { FormField } from '@/components/shared/FormField';
import { useFormValidation } from '@/hooks/useFormValidation';

export function LoanForm({
  open,
  onClose,
  onSubmit,
  loan,
  borrowers,
  loading = false,
}: LoanFormProps) {
  const { formData, errors, updateField, validate, setFormData } = useFormValidation({
    initialData: {
      borrower_id: '',
      amount: '',
      interest_rate: '',
      due_date: '',
      status: 'pending' as LoanStatus,
    },
    validationRules: [
      {
        field: 'borrower_id',
        validate: (value) => {
          if (!value) return 'Borrower is required';
          return undefined;
        },
      },
      {
        field: 'amount',
        validate: (value) => {
          if (!value) return 'Amount is required';
          const amountNum = typeof value === 'string' ? parseFloat(value) : value;
          if (isNaN(amountNum) || amountNum <= 0) return 'Amount must be a positive number';
          return undefined;
        },
      },
      {
        field: 'due_date',
        validate: (value) => {
          if (!value) return 'Due date is required';
          return undefined;
        },
      },
    ],
  });

  // Update form data when loan changes
  useEffect(() => {
    if (open) {
      if (loan) {
        setFormData({
          borrower_id: String(loan.borrower_id || (loan.borrower as any)?.id || ''),
          amount: loan.amount?.toString() || '',
          interest_rate: loan.interest_rate?.toString() || '',
          due_date: loan.due_date || '',
          status: (loan.status || 'pending') as LoanStatus,
        });
      } else {
        setFormData({
          borrower_id: '',
          amount: '',
          interest_rate: '',
          due_date: '',
          status: 'pending' as LoanStatus,
        });
      }
    }
  }, [open, loan, setFormData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      await onSubmit({
        borrower_id: formData.borrower_id,
        amount: typeof formData.amount === 'string' ? parseFloat(formData.amount) : formData.amount,
        interest_rate: formData.interest_rate ? parseFloat(String(formData.interest_rate)) : undefined,
        due_date: formData.due_date || undefined,
        status: formData.status,
      });
    }
  };

  const borrowerOptions = borrowers.map((b) => ({
    value: String(b.id),
    label: b.name.charAt(0).toUpperCase() + b.name.slice(1),
  }));

  const currentStatus = loan?.status || 'pending';
  const statusOptions = [{ value: 'paid', label: 'Paid' }];
  if (currentStatus !== 'paid') {
    statusOptions.unshift({
      value: currentStatus,
      label: currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1),
    });
  }

  return (
    <GenericFormDialog
      open={open}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={loan ? 'Edit Loan' : 'Add Loan'}
      description={loan ? 'Update loan information' : 'Create a new loan record'}
      loading={loading}
      isEditing={!!loan}
      maxWidth="sm:max-w-[500px]"
    >
      <FormField
        id="borrower"
        label="Borrower"
        type="combobox"
        value={formData.borrower_id}
        onChange={(value) => updateField('borrower_id', value)}
        error={errors.borrower_id}
        selectOptions={borrowerOptions}
        selectPlaceholder="Select a borrower"
        required
      />
      <FormField
        id="amount"
        label="Amount"
        type="number"
        value={formData.amount}
        onChange={(value) => updateField('amount', value)}
        error={errors.amount}
        placeholder="Enter loan amount"
        step="10"
        required
      />
      <FormField
        id="interest_rate"
        label="Interest Rate"
        type="number"
        value={formData.interest_rate}
        onChange={(value) => updateField('interest_rate', value)}
        error={errors.interest_rate}
        placeholder="Enter interest rate"
        step="1"
        info="The interest rate for this loan. If left empty, a default rate of 0% will be applied. Entering a value here overrides the default for this specific loan."
      />
      <FormField
        id="due_date"
        label="Due Date"
        type="date"
        value={formData.due_date}
        onChange={(value) => updateField('due_date', value)}
        error={errors.due_date}
        required
        min={!loan ? new Date().toISOString().split("T")[0] : undefined}
      />
      {loan && (
        <FormField
          id="status"
          label="Status"
          type="select"
          value={formData.status}
          onChange={(value) => updateField('status', value as LoanStatus)}
          selectOptions={statusOptions}
        />
      )}
    </GenericFormDialog>
  );
}
