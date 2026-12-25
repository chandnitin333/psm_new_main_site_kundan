import type { Select2Option } from './Select2';

/**
 * Plain (native) dropdown — no search box. Same props as Select2 for the single-select
 * case, so it can replace it directly. Keyboard (↑/↓, Enter, Tab, typing the first
 * letter) is handled by the browser.
 */
interface SimpleSelectProps {
  options: Select2Option[];
  value?: string | number;
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  name?: string;
  tabIndex?: number;
  // accepted for drop-in compatibility with Select2; ignored here
  searchable?: boolean;
  clearable?: boolean;
}

const SimpleSelect = ({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  label,
  required = false,
  disabled = false,
  error,
  className = '',
  name,
  tabIndex,
}: SimpleSelectProps) => (
  <div className={`w-full ${className}`}>
    {label && (
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
    )}
    <select
      name={name}
      value={value ?? ''}
      onChange={(e) => onChange?.(e.target.value)}
      disabled={disabled}
      tabIndex={tabIndex}
      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
        error ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <option value="" disabled>{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
    </select>
    {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
  </div>
);

export default SimpleSelect;
