import type { ReactNode, FormEvent } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface GenericFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  title: string;
  description?: string;
  loading?: boolean;
  submitText?: string;
  cancelText?: string;
  children: ReactNode;
  maxWidth?: string;
  isEditing?: boolean;
}

export function GenericFormDialog({
  open,
  onClose,
  onSubmit,
  title,
  description,
  loading = false,
  submitText,
  cancelText = 'Cancel',
  children,
  maxWidth = 'sm:max-w-[500px]',
  isEditing = false,
}: GenericFormDialogProps) {
  const defaultSubmitText = loading 
    ? 'Saving...' 
    : isEditing 
    ? 'Update' 
    : 'Create';

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className={maxWidth}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form onSubmit={onSubmit}>
          <div className="space-y-4 py-4">{children}</div>
          <DialogFooter className='gap-2'>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose} 
              disabled={loading}
            >
              {cancelText}
            </Button>
            <Button type="submit" disabled={loading}>
              {submitText || defaultSubmitText}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
