import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from '@/components/ui/dotted-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle, 
  MoveRight,
  Play
} from 'lucide-react';

interface AIEmployeeModalProps {
  employee: AIEmployeeDetails | null;
  isOpen: boolean;
  onClose: () => void;
}

export interface AIEmployeeDetails {
  id: string;
  name: string;
  role: string;
  tagline: string;
  avatar: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  status: string;
  responseTime: string;
  satisfaction: string;
  specialties: string[];
  capabilities: string[];
  useCases: string[];
  metrics: Array<{
    label: string;
    value: string;
    icon: React.ComponentType<any>;
  }>;
}

const getColorClasses = (color: string) => {
  switch (color) {
    case 'blue':
      return {
        bg: 'bg-blue-50 dark:bg-blue-950/20',
        border: 'border-blue-200 dark:border-blue-800',
        text: 'text-blue-600 dark:text-blue-400',
        icon: 'text-blue-500'
      };
    case 'green':
      return {
        bg: 'bg-green-50 dark:bg-green-950/20',
        border: 'border-green-200 dark:border-green-800',
        text: 'text-green-600 dark:text-green-400',
        icon: 'text-green-500'
      };
    case 'purple':
      return {
        bg: 'bg-purple-50 dark:bg-purple-950/20',
        border: 'border-purple-200 dark:border-purple-800',
        text: 'text-purple-600 dark:text-purple-400',
        icon: 'text-purple-500'
      };
    case 'orange':
      return {
        bg: 'bg-orange-50 dark:bg-orange-950/20',
        border: 'border-orange-200 dark:border-orange-800',
        text: 'text-orange-600 dark:text-orange-400',
        icon: 'text-orange-500'
      };
    case 'pink':
      return {
        bg: 'bg-pink-50 dark:bg-pink-950/20',
        border: 'border-pink-200 dark:border-pink-800',
        text: 'text-pink-600 dark:text-pink-400',
        icon: 'text-pink-500'
      };
    default:
      return {
        bg: 'bg-gray-50 dark:bg-gray-950/20',
        border: 'border-gray-200 dark:border-[#2a2a2a]',
        text: 'text-gray-600 dark:text-gray-400',
        icon: 'text-gray-500'
      };
  }
};

export const AIEmployeeModal: React.FC<AIEmployeeModalProps> = ({ employee, isOpen, onClose }) => {
  if (!employee) return null;

  const colors = getColorClasses(employee.color);
  const IconComponent = employee.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto border-0 bg-white/95 dark:bg-black/95 backdrop-blur-sm">
        <DialogHeader className="pb-4">
          <DialogTitle className="sr-only">
            {employee.name} - AI Employee Details
          </DialogTitle>
        </DialogHeader>

        {/* Employee Header - Compact */}
        <div className="flex items-start gap-4 pb-4 border-b border-gray-100 dark:border-[#2a2a2a]">
          <div className={`w-12 h-12 rounded-lg ${colors.bg} ${colors.border} border flex items-center justify-center shrink-0`}>
            <IconComponent className={`w-6 h-6 ${colors.icon}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h2 className="heading-secondary text-foreground">
                {employee.name}
              </h2>
              <Badge variant="secondary" className="text-xs">
                {employee.status}
              </Badge>
            </div>
            <p className="text-body-small text-muted-foreground mb-2">
              {employee.role}
            </p>
            <p className="text-body-small text-muted-foreground italic">
              "{employee.tagline}"
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-3 py-4">
          {employee.metrics.map((metric, idx) => {
            const MetricIcon = metric.icon;
            return (
              <div key={idx} className="text-center">
                <div className={`w-8 h-8 rounded-lg ${colors.bg} ${colors.border} border flex items-center justify-center mx-auto mb-1`}>
                  <MetricIcon className={`w-4 h-4 ${colors.icon}`} />
                </div>
                <div className="text-lg font-semibold text-foreground">
                  {metric.value}
                </div>
                <div className="text-xs text-muted-foreground">
                  {metric.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* About */}
        <div className="py-4 border-t border-gray-100 dark:border-[#2a2a2a]">
          <h3 className="heading-quaternary text-foreground mb-3">
            Conversation History
          </h3>
          <p className="text-body-small text-muted-foreground mb-4">
            Chat directly with {employee.name} to understand capabilities and get personalized assistance.
          </p>
        </div>

        {/* Specialties - Compact Grid */}
        <div className="py-4 border-t border-gray-100 dark:border-[#2a2a2a]">
          <h3 className="text-lg tracking-tight font-normal text-foreground mb-3">
            Core Specialties
          </h3>
          <div className="grid grid-cols-1 gap-2">
            {employee.specialties.slice(0, 3).map((specialty, idx) => (
              <div key={idx} className="flex items-center gap-3 text-sm">
                <CheckCircle className={`w-4 h-4 ${colors.icon} shrink-0`} />
                <span className="text-muted-foreground">{specialty}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Success Highlight */}
        <div className="py-4 border-t border-gray-100 dark:border-[#2a2a2a]">
          <h3 className="text-lg tracking-tight font-normal text-foreground mb-3">
            Recent Success
          </h3>
          <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-[#2a2a2a]">
            <p className="text-sm leading-relaxed tracking-tight text-muted-foreground">
              {employee.useCases[0]}
            </p>
          </div>
        </div>

        {/* Action Buttons - Landing Page Style */}
        <div className="pt-4 border-t border-gray-100 dark:border-[#2a2a2a]">
          <div className="flex flex-col gap-3">
            <p className="text-sm tracking-tight text-muted-foreground text-center">
              Ready to work with {employee.name.split(' ')[0]}?
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button size="lg" className="flex-1 gap-4 bg-black text-white hover:bg-gray-800 border-black">
                Start Project <Play className="w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline" className="flex-1 gap-4">
                Learn More <MoveRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
