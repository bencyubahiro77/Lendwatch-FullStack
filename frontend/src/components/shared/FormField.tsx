import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { InfoTooltip } from '@/components/shared/InfoTooltip';
import { SearchableSelect } from '@/components/shared/SearchableSelect';

interface SelectOption { value: string; label: string; }

export interface FormFieldProps {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'select' | 'combobox' | 'date' | 'tel';
  value?: string | number;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  selectOptions?: SelectOption[];
  selectPlaceholder?: string;
  step?: string | number;
  min?: string | number;
  max?: string | number;
  info?: string;
  hideLabel?: boolean;
}

export function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  required = false,
  disabled = false,
  className = '',
  selectOptions = [],
  selectPlaceholder = 'Select an option',
  step,
  min,
  max,
  info,
  hideLabel = false,
}: FormFieldProps) {
  const hasError = !!error;

  return (
    <div className="space-y-2">
      {!hideLabel && (
        <div className="flex items-center gap-1">
          <Label htmlFor={id}>
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          {info && <InfoTooltip content={info} />}
        </div>
      )}

      {type === 'combobox' ? (
        <SearchableSelect
          options={selectOptions}
          value={value ? String(value) : undefined}
          onChange={onChange}
          placeholder={selectPlaceholder}
          hasError={hasError}
          disabled={disabled}
        />
      ) : type === 'select' ? (
        <Select
          defaultValue={value ? String(value) : undefined}
          value={value ? String(value) : undefined}
          onValueChange={onChange}
          disabled={disabled}
        >
          <SelectTrigger
            className={`${hasError ? 'border-red-500' : ''} ${className}`}
          >
            <SelectValue placeholder={selectPlaceholder} />
          </SelectTrigger>
          <SelectContent>
            {selectOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : type === 'date' ? (
        <div className="relative">
          <Input
            id={id}
            type="date"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            className={`${hasError ? 'border-red-500' : ''} pr-10 ${className}`}
            min={min}
            max={max}
            step={step}
          />
        </div>
      ) : (
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={`${hasError ? 'border-red-500' : ''} ${className}`}
          step={step}
          min={min}
          max={max}
        />
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
