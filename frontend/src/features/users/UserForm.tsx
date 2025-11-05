import { useEffect } from 'react';
import type { UserFormProps } from '@/types';
import { GenericFormDialog } from '@/components/shared/GenericFormDialog';
import { FormField } from '@/components/shared/FormField';
import { useFormValidation } from '@/hooks/useFormValidation';


export function UserForm({ open, onClose, onSubmit, user, loading }: UserFormProps) {
  const { formData, errors, updateField, validate, setFormData } = useFormValidation({
    initialData: {
      full_name: '',
      email: '',
    },
    validationRules: [
      {
        field: 'full_name',
        validate: (value) => {
          if (!value?.trim()) return 'Full name is required';
          return undefined;
        },
      },
      {
        field: 'email',
        validate: (value) => {
          if (!value?.trim()) return 'Email is required';
          if (!/\S+@\S+\.\S+/.test(value)) return 'Email is invalid';
          return undefined;
        },
      },
    ],
  });

  useEffect(() => {
    if (open) {
      if (user) {
        setFormData({
          full_name: user.full_name,
          email: user.email,
        });
      } else {
        setFormData({
          full_name: '',
          email: '',
        });
      }
    }
  }, [open, user, setFormData]);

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
      title={user ? 'Edit User' : 'Add New User'}
      description={user ? 'Update user information' : 'Enter the user details below'}
      loading={loading}
      isEditing={!!user}
      maxWidth="sm:max-w-[425px]"
    >
      <FormField
        id="full_name"
        label="Full Name"
        value={formData.full_name}
        onChange={(value) => updateField('full_name', value)}
        error={errors.full_name}
        placeholder="John Doe"
        required
      />
      <FormField
        id="email"
        label="Email"
        type="email"
        value={formData.email}
        onChange={(value) => updateField('email', value)}
        error={errors.email}
        placeholder="john@example.com"
        required
      />
    </GenericFormDialog>
  );
}
