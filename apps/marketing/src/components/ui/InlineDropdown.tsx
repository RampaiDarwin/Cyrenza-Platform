"use client";

import React, { useState, useRef, useEffect } from 'react';
import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, ChevronDown } from 'lucide-react';

// Simple cn utility function for className merging
const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};

interface DropdownOption {
  value: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

interface InlineDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  allowEdit?: boolean;
  onEdit?: (value: string) => void;
}

export const InlineDropdown: React.FC<InlineDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = "Select option",
  className,
  disabled = false,
  allowEdit = false,
  onEdit
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(option => option.value === value);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setEditing(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleEdit = () => {
    if (!allowEdit || !onEdit) return;
    setEditValue(selectedOption?.label || '');
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleSaveEdit = () => {
    if (onEdit && editValue.trim()) {
      onEdit(editValue.trim());
    }
    setEditing(false);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setEditValue('');
  };

  const handleOptionSelect = (optionValue: string) => {
    if (!disabled) {
      onChange(optionValue);
      setIsOpen(false);
    }
  };

  return (
    <div className={cn("relative z-50", className)} ref={dropdownRef}>
      {/* Main Trigger */}
      <div className="flex flex-col items-start gap-y-1 rounded-lg border border-gray-200 bg-white p-1 shadow-sm relative z-50">
        {/* Editable Header (if allowEdit is true) */}
        {allowEdit && (
          <div className="group relative flex h-7 w-full cursor-pointer items-center overflow-hidden rounded text-xs">
            <AnimatePresence>
              {editing ? (
                <motion.div
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 10, opacity: 0 }}
                  key="editing"
                  className="absolute left-0 flex w-full items-center justify-between"
                >
                  <input
                    ref={inputRef}
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit();
                      if (e.key === 'Escape') handleCancelEdit();
                    }}
                    className="ml-2 w-4/6 cursor-text bg-transparent outline-none text-gray-900"
                  />
                  <div className="absolute right-0 mr-2 flex items-center gap-x-1">
                    <button
                      className="rounded bg-gray-200 p-[3px] text-gray-700 hover:bg-gray-300 transition-colors"
                      onClick={handleSaveEdit}
                    >
                      <Check size={10} />
                    </button>
                    <button
                      className="rounded bg-gray-200 p-[3px] text-gray-700 hover:bg-gray-300 transition-colors"
                      onClick={handleCancelEdit}
                    >
                      <X size={10} />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 10, opacity: 0 }}
                  key="display"
                  className="absolute right-0 flex w-full items-center text-gray-900"
                  onClick={handleEdit}
                >
                  <span className="ml-2">{selectedOption?.label || placeholder}</span>
                </motion.button>
              )}
            </AnimatePresence>
            <div
              className={cn(
                'pointer-events-none absolute left-0 h-full w-full bg-gray-100 transition-colors',
                editing ? 'block' : 'hidden group-hover:block'
              )}
            />
          </div>
        )}

        {/* Main Dropdown Button */}
        <button
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            "flex w-full items-center justify-between rounded px-2 py-1.5 text-xs transition-colors outline-none focus:outline-none",
            disabled
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "hover:bg-gray-100 text-gray-900"
          )}
        >
          <div className="flex items-center gap-2">
            {selectedOption?.icon}
            <span>{selectedOption?.label || placeholder}</span>
          </div>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown size={12} />
          </motion.div>
        </button>

        {/* Dropdown Options */}
        <AnimatePresence>
          {isOpen && (
            <>
              <hr className="w-full border-gray-200" />
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full space-y-1"
              >
                {options.map((option) => (
                  <motion.button
                    key={option.value}
                    onClick={() => handleOptionSelect(option.value)}
                    disabled={option.disabled}
                    className={cn(
                      "flex w-full items-center justify-between rounded px-2 py-1.5 text-xs transition-colors text-left",
                      option.disabled
                        ? "text-gray-400 cursor-not-allowed"
                        : option.value === value
                        ? "bg-primary-50 text-primary-700"
                        : "hover:bg-gray-100 text-gray-900"
                    )}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                  >
                    <div className="flex items-center gap-2">
                      {option.icon}
                      <span>{option.label}</span>
                    </div>
                    {option.value === value && (
                      <Check size={12} className="text-blue-600" />
                    )}
                  </motion.button>
                ))}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
