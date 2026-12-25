import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Search } from 'lucide-react';
import { useMarathiSearch } from '../../hooks/useMarathiSearch';

export interface Select2Option {
  value: string | number;
  label: string;
  disabled?: boolean;
}

interface Select2Props {
  options: Select2Option[];
  value?: string | number | (string | number)[];
  onChange?: (value: string | number | (string | number)[]) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  searchable?: boolean;
  clearable?: boolean;
  multiple?: boolean;
  name?: string;
  tabIndex?: number;
}

const Select2 = ({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  label,
  required = false,
  disabled = false,
  error,
  className = '',
  searchable = true,
  clearable = true,
  multiple = false,
  name,
  tabIndex,
}: Select2Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlighted, setHighlighted] = useState(-1); // keyboard-highlighted option index
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen, searchable]);

  // English typing also finds Marathi options (malmatta → मालमत्ता)
  const matchesSearch = useMarathiSearch(searchTerm);
  const filteredOptions = options.filter((option) => matchesSearch(option.label));

  const selectedOptions = multiple
    ? options.filter((opt) => (value as (string | number)[])?.includes(opt.value))
    : options.find((opt) => opt.value === value);

  const handleSelect = (optionValue: string | number) => {
    if (multiple) {
      const currentValues = (value as (string | number)[]) || [];
      const newValues = currentValues.includes(optionValue)
        ? currentValues.filter((v) => v !== optionValue)
        : [...currentValues, optionValue];
      onChange?.(newValues);
    } else {
      onChange?.(optionValue);
      setIsOpen(false);
      setSearchTerm('');
      // keep keyboard flow: focus returns to the field so Tab goes to the next one
      triggerRef.current?.focus();
    }
  };

  // ---- Keyboard support: ↓/↑ open + move, Enter selects, Esc closes, Tab closes ----
  const openList = () => {
    if (disabled) return;
    const cur = filteredOptions.findIndex((o) => o.value === value);
    setHighlighted(cur >= 0 ? cur : 0);
    setIsOpen(true);
  };

  const closeList = (refocus: boolean) => {
    setIsOpen(false);
    setSearchTerm('');
    setHighlighted(-1);
    if (refocus) triggerRef.current?.focus();
  };

  const moveHighlight = (dir: 1 | -1) => {
    const n = filteredOptions.length;
    if (!n) return;
    let i = highlighted;
    for (let step = 0; step < n; step++) {
      i = (i + dir + n) % n;
      if (!filteredOptions[i].disabled) break;
    }
    setHighlighted(i);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openList();
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); moveHighlight(1); break;
      case 'ArrowUp': e.preventDefault(); moveHighlight(-1); break;
      case 'Enter': {
        e.preventDefault();
        const opt = filteredOptions[highlighted];
        if (opt && !opt.disabled) handleSelect(opt.value);
        break;
      }
      case 'Escape': e.preventDefault(); e.stopPropagation(); closeList(true); break;
      case 'Tab': closeList(false); break; // let Tab move to the next field
    }
  };

  // keep highlight valid while typing in search, and scroll it into view
  useEffect(() => {
    if (isOpen && highlighted >= filteredOptions.length) setHighlighted(filteredOptions.length ? 0 : -1);
  }, [isOpen, filteredOptions.length, highlighted]);

  useEffect(() => {
    if (!isOpen || highlighted < 0 || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-idx="${highlighted}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, highlighted]);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(multiple ? [] : '');
  };

  const getDisplayValue = () => {
    if (multiple && Array.isArray(selectedOptions)) {
      return selectedOptions.length > 0
        ? `${selectedOptions.length} selected`
        : placeholder;
    }
    return selectedOptions && !Array.isArray(selectedOptions)
      ? selectedOptions.label
      : placeholder;
  };

  const hasValue = multiple
    ? Array.isArray(value) && value.length > 0
    : value !== undefined && value !== '';

  return (
    <div className={`w-full ${className}`} ref={containerRef} onKeyDown={handleKeyDown}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          name={name}
          onClick={() => { if (disabled) return; if (isOpen) closeList(false); else openList(); }}
          disabled={disabled}
          tabIndex={tabIndex}
          className={`w-full px-4 py-2 text-left border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors flex items-center justify-between ${
            error
              ? 'border-red-500 dark:border-red-500'
              : 'border-gray-300 dark:border-gray-600'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <span className={!hasValue ? 'text-gray-400' : ''}>
            {getDisplayValue()}
          </span>
          <div className="flex items-center gap-2">
            {clearable && hasValue && !disabled && (
              <X
                className="w-4 h-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                onClick={handleClear}
              />
            )}
            <ChevronDown
              className={`w-4 h-4 text-gray-400 transition-transform ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-hidden">
            {searchable && (
              <div className="p-2 border-b border-gray-200 dark:border-gray-700">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setHighlighted(0); }}
                    placeholder="Search..."
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            )}

            <div className="overflow-y-auto max-h-48" ref={listRef}>
              {filteredOptions.length === 0 ? (
                <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">
                  No options found
                </div>
              ) : (
                filteredOptions.map((option, idx) => {
                  const isSelected = multiple
                    ? (value as (string | number)[])?.includes(option.value)
                    : value === option.value;
                  const isHighlighted = idx === highlighted;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      data-idx={idx}
                      tabIndex={-1}
                      onMouseEnter={() => setHighlighted(idx)}
                      onClick={() => !option.disabled && handleSelect(option.value)}
                      disabled={option.disabled}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        isSelected
                          ? 'bg-primary-600 text-white'
                          : isHighlighted
                            ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      } ${isHighlighted && isSelected ? 'ring-2 ring-inset ring-primary-300' : ''} ${
                        option.disabled
                          ? 'opacity-50 cursor-not-allowed'
                          : 'cursor-pointer'
                      }`}
                    >
                      {multiple && (
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="mr-2"
                        />
                      )}
                      {option.label}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default Select2;
