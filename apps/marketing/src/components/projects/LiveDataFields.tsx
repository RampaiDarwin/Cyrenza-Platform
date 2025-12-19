import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Edit3, 
  Check, 
  X, 
  DollarSign,
  Calendar,
  Users,
  Target,
  Activity,
  Zap,
  Clock,
  BarChart3,
  Hash,
  Type,
  Percent
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Data field types
export type FieldType = 'text' | 'number' | 'currency' | 'percentage' | 'date' | 'select' | 'multi-select' | 'progress';

// Status indicators for real-time updates
export type UpdateStatus = 'idle' | 'updating' | 'success' | 'error' | 'syncing';

const STATUS_COLORS: Record<UpdateStatus, string> = {
  idle: 'bg-gray-400',
  updating: 'bg-blue-500 animate-pulse',
  success: 'bg-green-500',
  error: 'bg-red-500',
  syncing: 'bg-yellow-500 animate-pulse'
};

export interface DataFieldConfig {
  id: string;
  label: string;
  type: FieldType;
  value: any;
  placeholder?: string;
  options?: string[]; // For select fields
  min?: number;
  max?: number;
  currency?: string;
  format?: string;
  icon?: React.ComponentType<any>;
  category: 'project' | 'budget' | 'team' | 'timeline' | 'metrics';
  editable: boolean;
  realTime: boolean; // Whether this field updates in real-time
  aiAssisted?: boolean; // Whether AI can suggest values
}

interface DataFieldProps {
  field: DataFieldConfig;
  status: UpdateStatus;
  onChange: (fieldId: string, newValue: any) => void;
  onStatusChange?: (fieldId: string, status: UpdateStatus) => void;
  className?: string;
}

export const InteractiveDataField: React.FC<DataFieldProps> = ({
  field,
  status,
  onChange,
  onStatusChange,
  className
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(field.value);
  const [previousValue, setPreviousValue] = useState(field.value);
  const inputRef = useRef<HTMLInputElement>(null);

  // Watch for external value changes (real-time updates)
  useEffect(() => {
    if (field.value !== previousValue && !isEditing) {
      setPreviousValue(field.value);
      setTempValue(field.value);
      
      // Show success animation for real-time updates
      if (field.realTime && onStatusChange) {
        onStatusChange(field.id, 'success');
        setTimeout(() => onStatusChange(field.id, 'idle'), 2000);
      }
    }
  }, [field.value, previousValue, isEditing, field.realTime, field.id, onStatusChange]);

  // Focus input when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleEdit = () => {
    if (!field.editable) return;
    setIsEditing(true);
    setTempValue(field.value);
  };

  const handleSave = async () => {
    if (tempValue !== field.value) {
      if (onStatusChange) onStatusChange(field.id, 'updating');
      
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        onChange(field.id, tempValue);
        
        if (onStatusChange) onStatusChange(field.id, 'success');
        setTimeout(() => onStatusChange && onStatusChange(field.id, 'idle'), 2000);
      } catch (error) {
        if (onStatusChange) onStatusChange(field.id, 'error');
        setTimeout(() => onStatusChange && onStatusChange(field.id, 'idle'), 2000);
      }
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempValue(field.value);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const formatValue = (value: any) => {
    switch (field.type) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: field.currency || 'USD'
        }).format(value || 0);
      case 'percentage':
        return `${value || 0}%`;
      case 'date':
        return value ? new Date(value).toLocaleDateString() : 'Not set';
      case 'number':
        return (value || 0).toLocaleString();
      default:
        return value || field.placeholder || '';
    }
  };

  const getFieldIcon = () => {
    if (field.icon) return field.icon;
    
    switch (field.type) {
      case 'currency': return DollarSign;
      case 'percentage': return Percent;
      case 'date': return Calendar;
      case 'number': return Hash;
      default: return Type;
    }
  };

  const IconComponent = getFieldIcon();

  const renderInput = () => {
    switch (field.type) {
      case 'select':
        return (
          <select 
            value={tempValue || ''}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTempValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent border-none outline-none text-sm font-normal tracking-tighter text-gray-900 cursor-pointer"
          >
            <option value="">Select...</option>
            {field.options?.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
      case 'date':
        return (
          <input
            ref={inputRef}
            type="date"
            value={tempValue || ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTempValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent border-none outline-none text-sm font-normal tracking-tighter text-gray-900"
            placeholder={field.placeholder}
          />
        );
      case 'number':
      case 'currency':
      case 'percentage':
        return (
          <input
            ref={inputRef}
            type="number"
            value={tempValue || ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTempValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent border-none outline-none text-sm font-normal tracking-tighter text-gray-900"
            placeholder={field.placeholder}
            min={field.min}
            max={field.max}
            step={field.type === 'currency' ? '0.01' : '1'}
          />
        );
      default:
        return (
          <input
            ref={inputRef}
            type="text"
            value={tempValue || ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTempValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent border-none outline-none text-sm font-normal tracking-tighter text-gray-900"
            placeholder={field.placeholder}
          />
        );
    }
  };

  const isChanged = field.value !== previousValue;

  return (
    <motion.div
      layout
      className={cn(
        "group relative bg-white border border-gray-200 rounded-lg p-3 transition-all",
        "hover:border-gray-300 hover:shadow-sm",
        isEditing && "border-blue-300 shadow-sm",
        isChanged && "ring-2 ring-green-100 border-green-300",
        className
      )}
      initial={false}
      animate={{
        scale: isChanged ? 1.02 : 1,
        transition: { duration: 0.2 }
      }}
    >
      {/* Status Indicator */}
      <div className="absolute top-2 right-2 flex items-center gap-1">
        {field.realTime && (
          <div 
            className={cn("w-2 h-2 rounded-full transition-colors", STATUS_COLORS[status])}
            title={`Status: ${status}`}
          />
        )}
        {field.aiAssisted && (
          <div title="AI Assisted">
            <Zap className="w-3 h-3 text-yellow-500" />
          </div>
        )}
        {isChanged && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-2 h-2 bg-green-500 rounded-full"
          />
        )}
      </div>

      {/* Field Header */}
      <div className="flex items-center gap-2 mb-2">
        <IconComponent className="w-4 h-4 text-gray-500" />
        <span className="text-xs font-normal tracking-tighter text-gray-600 uppercase">
          {field.label}
        </span>
      </div>

      {/* Field Content */}
      <div className="flex items-center justify-between">
        {isEditing ? (
          <div className="flex-1 flex items-center gap-2">
            <div className="flex-1">
              {renderInput()}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleSave}
                className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors"
                title="Save"
              >
                <Check className="w-3 h-3" />
              </button>
              <button
                onClick={handleCancel}
                className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Cancel"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        ) : (
          <div 
            className={cn(
              "flex-1 cursor-pointer",
              field.editable && "hover:bg-gray-50 rounded px-2 py-1 -mx-2 -my-1"
            )}
            onClick={handleEdit}
          >
            <div className="text-sm font-normal tracking-tighter text-gray-900">
              {formatValue(field.value)}
            </div>
            {field.editable && (
              <Edit3 className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 absolute bottom-2 right-6 transition-opacity" />
            )}
          </div>
        )}
      </div>

      {/* Real-time Activity Indicator */}
      <AnimatePresence>
        {status === 'updating' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute inset-0 bg-blue-50/80 backdrop-blur-sm rounded-lg flex items-center justify-center"
          >
            <div className="flex items-center gap-2 text-xs text-blue-600">
              <Activity className="w-3 h-3 animate-pulse" />
              Updating...
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Container for managing multiple data fields
interface LiveDataFieldsProps {
  fields: DataFieldConfig[];
  onFieldChange: (fieldId: string, newValue: any) => void;
  className?: string;
}

export const LiveDataFields: React.FC<LiveDataFieldsProps> = ({
  fields,
  onFieldChange,
  className
}) => {
  const [fieldStatuses, setFieldStatuses] = useState<Record<string, UpdateStatus>>({});

  const handleStatusChange = (fieldId: string, status: UpdateStatus) => {
    setFieldStatuses(prev => ({ ...prev, [fieldId]: status }));
  };

  // Simulate real-time updates for demo
  useEffect(() => {
    const interval = setInterval(() => {
      const realTimeFields = fields.filter(f => f.realTime);
      if (realTimeFields.length > 0) {
        const randomField = realTimeFields[Math.floor(Math.random() * realTimeFields.length)];
        
        // Simulate value changes
        let newValue = randomField.value;
        switch (randomField.type) {
          case 'number':
            newValue = (randomField.value || 0) + Math.floor(Math.random() * 3) - 1;
            break;
          case 'percentage':
            newValue = Math.max(0, Math.min(100, (randomField.value || 0) + (Math.random() * 2 - 1)));
            break;
          case 'currency':
            newValue = Math.max(0, (randomField.value || 0) + (Math.random() * 1000 - 500));
            break;
        }
        
        if (newValue !== randomField.value) {
          onFieldChange(randomField.id, newValue);
        }
      }
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [fields, onFieldChange]);

  // Group fields by category
  const groupedFields = fields.reduce((acc, field) => {
    if (!acc[field.category]) acc[field.category] = [];
    acc[field.category].push(field);
    return acc;
  }, {} as Record<string, DataFieldConfig[]>);

  const categoryIcons = {
    project: Target,
    budget: DollarSign,
    team: Users,
    timeline: Clock,
    metrics: BarChart3
  };

  const categoryLabels = {
    project: 'Project Details',
    budget: 'Budget & Finance',
    team: 'Team & Resources',
    timeline: 'Timeline & Milestones',
    metrics: 'Performance Metrics'
  };

  return (
    <div className={cn("space-y-6", className)}>
      {Object.entries(groupedFields).map(([category, categoryFields]) => {
        const IconComponent = categoryIcons[category as keyof typeof categoryIcons] || Target;
        
        return (
          <div key={category} className="space-y-3">
            <div className="flex items-center gap-2 mb-3">
              <IconComponent className="w-4 h-4 text-gray-600" />
              <h4 className="text-sm font-normal tracking-tighter text-gray-900">
                {categoryLabels[category as keyof typeof categoryLabels] || category}
              </h4>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {categoryFields.map(field => (
                <InteractiveDataField
                  key={field.id}
                  field={field}
                  status={fieldStatuses[field.id] || 'idle'}
                  onChange={onFieldChange}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
