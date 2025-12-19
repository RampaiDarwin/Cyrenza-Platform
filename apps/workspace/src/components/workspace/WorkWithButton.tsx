import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { 
  Zap,
  Circle,
  User
} from 'lucide-react';
import { AI_EMPLOYEES, getStatusColor } from '@/utils/aiEmployees';

interface WorkWithButtonProps {
  className?: string;
}

export function WorkWithButton({ className }: WorkWithButtonProps) {
  const navigate = useNavigate();
  const allEmployees = AI_EMPLOYEES; // Show all 5 employees

  const handleEmployeeSelect = (employeeId: string) => {
    // Navigate to AI Employee interface with the selected employee
    navigate(`/ai-employees?employee=${employeeId}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={`h-7 w-7 p-0 ${className}`}>
          <Zap className="h-3 w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          AI Employees
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {allEmployees.map((employee) => (
          <DropdownMenuItem
            key={employee.id}
            onClick={() => handleEmployeeSelect(employee.id)}
            className={`px-3 py-3 cursor-pointer hover:bg-muted/50 focus:bg-muted/50 ${
              employee.status === 'busy' ? 'opacity-60' : ''
            }`}
          >
            <div className="flex items-center space-x-3 w-full">
              {/* Employee Avatar */}
              <div className="h-6 w-6 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="h-3 w-3 text-gray-500" />
              </div>
              
              {/* Employee Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <p className="text-sm font-normal tracking-tight truncate">{employee.name}</p>
                  <Circle className={`h-2 w-2 fill-current ${getStatusColor(employee.status)}`} />
                </div>
                <p className="text-xs font-normal tracking-tight text-muted-foreground truncate">{employee.role}</p>
                {employee.status === 'busy' && (
                  <Badge variant="secondary" className="text-xs font-normal tracking-tight mt-1">
                    Currently busy
                  </Badge>
                )}
              </div>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
