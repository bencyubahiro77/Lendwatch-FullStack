import { useEffect } from 'react';
import type { BorrowerFormProps } from '@/types';
import { GenericFormDialog } from '@/components/shared/GenericFormDialog';
import { FormField } from '@/components/shared/FormField';
import { useFormValidation } from '@/hooks/useFormValidation';


export function BorrowerForm({
  open,
  onClose,
  onSubmit,
  borrower,
  loading = false,
}: BorrowerFormProps) {
  const { formData, errors, updateField, validate, setFormData } = useFormValidation({
    initialData: {
      name: '',
      phone: '',
    },
    validationRules: [
      {
        field: 'name',
        validate: (value) => {
          if (!value?.trim()) return 'Name is required';
          return undefined;
        },
      },
      {
        field: 'phone',
        validate: (value) => {
          if (!value?.trim()) return 'Phone is required';
          if (!/^[0-9+\-\s()]+$/.test(value)) return 'Invalid phone number format';
          return undefined;
        },
      },
    ],
  });

  useEffect(() => {
    if (open) {
      if (borrower) {
        setFormData({
          name: borrower.name,
          phone: borrower.phone,
        });
      } else {
        setFormData({
          name: '',
          phone: '',
        });
      }
    }
  }, [open, borrower, setFormData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      await onSubmit(formData);
    }
  };

  return (
    <GenericFormDialog
      open={open}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={borrower ? 'Edit Borrower' : 'Add Borrower'}
      description={borrower ? 'Update borrower information' : 'Add a new borrower to your system'}
      loading={loading}
      isEditing={!!borrower}
      maxWidth="sm:max-w-[425px]"
    >
      <FormField
        id="name"
        label="Name"
        value={formData.name}
        onChange={(value) => updateField('name', value)}
        error={errors.name}
        placeholder="Enter borrower name"
        required
      />
      <FormField
        id="phone"
        label="Phone"
        type="tel"
        value={formData.phone}
        onChange={(value) => updateField('phone', value)}
        error={errors.phone}
        placeholder="Enter phone number"
        required
      />
    </GenericFormDialog>
  );
}
