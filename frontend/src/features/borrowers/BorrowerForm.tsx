import { useEffect } from 'react';
import type { BorrowerFormProps } from '@/types';
import { GenericFormDialog } from '@/components/shared/GenericFormDialog';
import { FormField } from '@/components/shared/FormField';
import { Label } from '@/components/ui/label';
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
      phone_prefix: '078',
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
          if (!value) return 'Phone number is required';
          if (!/^\d{7}$/.test(value)) return 'Phone number must be exactly 7 digits';
          return undefined;
        },
      },
    ],
  });

  useEffect(() => {
    if (open) {
      if (borrower) {
        const fullPhone = borrower.phone || '';
        const prefix = fullPhone.substring(0, 3);
        const number = fullPhone.substring(3);

        const validPrefixes = ['078', '079', '072', '073'];
        const currentPrefix = validPrefixes.includes(prefix) ? prefix : '078';

        setFormData({
          name: borrower.name,
          phone_prefix: currentPrefix,
          phone: number,
        });
      } else {
        setFormData({
          name: '',
          phone_prefix: '078',
          phone: '',
        });
      }
    }
  }, [open, borrower, setFormData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const { phone_prefix, phone, ...rest } = formData;
      await onSubmit({
        ...rest,
        phone: `${phone_prefix}${phone}`,
      });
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
      <div className="space-y-2">
        <Label htmlFor="phone">
          Phone Number <span className="text-red-500">*</span>
        </Label>
        <div className="grid grid-cols-4 gap-2">
          <FormField
            id="phone_prefix"
            label="Prefix"
            hideLabel
            type="select"
            value={formData.phone_prefix}
            onChange={(value) => updateField('phone_prefix', value)}
            selectOptions={[
              { value: '078', label: '078' },
              { value: '079', label: '079' },
              { value: '072', label: '072' },
              { value: '073', label: '073' },
            ]}
            required
          />
          <div className="col-span-3">
            <FormField
              id="phone"
              label="Phone Number"
              hideLabel
              type="number"
              value={formData.phone}
              onChange={(value) => {
                // Limit to 7 digits
                if (value.length <= 7) {
                  updateField('phone', value);
                }
              }}
              error={errors.phone}
              placeholder="eg:1234567"
              required
            />
          </div>
        </div>
      </div>
    </GenericFormDialog>
  );
}
