import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, CheckCircle, Play, Users, BarChart3, Calendar, MessageSquare } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

interface TourStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  screenshot?: string;
  highlight?: string;
  action?: {
    text: string;
    onClick: () => void;
  };
}

export const ProductTour: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);

  const tourSteps: TourStep[] = [
    {
      id: 'welcome',
      title: 'Welcome to Your AI Workforce!',
      description: 'Meet your personal team of AI employees ready to transform how you work. Each AI employee specializes in different tasks and can learn your preferences.',
      icon: <Users className="w-6 h-6" />,
      highlight: 'Your AI team is available 24/7 and gets smarter over time.'
    },
    {
      id: 'dashboard',
      title: 'Your Command Center',
      description: 'The Dashboard gives you a complete overview of your AI workforce activity, task completion rates, and performance metrics.',
      icon: <BarChart3 className="w-6 h-6" />,
      highlight: 'Track productivity gains and see real-time insights.',
      action: {
        text: 'Preview Dashboard',
        onClick: () => {
          // Would show dashboard preview/overlay
          console.log('Show dashboard preview');
        }
      }
    },
    {
      id: 'ai-employees',
      title: 'Meet Your AI Employees',
      description: 'Each AI employee has unique skills. You can assign tasks, set priorities, and watch them work. They collaborate just like human team members.',
      icon: <Users className="w-6 h-6" />,
      highlight: 'Start with Cy Strategic Analyst (Customer Support) or Cy Marketing Specialist (Data Analysis).',
      action: {
        text: 'Meet Your Team',
        onClick: () => {
          console.log('Show AI employees preview');
        }
      }
    },
    {
      id: 'tasks',
      title: 'Task Management Made Simple',
      description: 'Create tasks, set deadlines, and assign them to your AI employees. Track progress and get notifications when work is complete.',
      icon: <CheckCircle className="w-6 h-6" />,
      highlight: 'AI employees can handle complex, multi-step workflows.',
      action: {
        text: 'Create First Task',
        onClick: () => {
          console.log('Show task creation');
        }
      }
    },
    {
      id: 'communication',
      title: 'Stay Connected',
      description: 'Communicate with your AI employees through natural conversation. Ask questions, give feedback, and collaborate in real-time.',
      icon: <MessageSquare className="w-6 h-6" />,
      highlight: 'Chat naturally - no complex commands needed.'
    }
  ];

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    navigate('/app/workspace');
  };

  const handleComplete = () => {
    navigate('/app/workspace');
  };

  const currentTourStep = tourSteps[currentStep];
  const progress = ((currentStep + 1) / tourSteps.length) * 100;

  return (
    <div className="w-full bg-background min-h-screen">
      {/* Header */}
      <div className="bg-background border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img src={CyrenzaLogo} alt="Cyrenza" className="h-8 w-8" />
              <span className="text-xl font-semibold text-foreground tracking-tight">Cyrenza</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-muted-foreground">
                {currentStep + 1} of {tourSteps.length}
              </div>
              <Tooltip 
                content="Skip the tour and go directly to your dashboard" 
                position="bottom"
                variant="default"
                size="sm"
              >
                <Button
                  variant="ghost"
                  onClick={handleSkip}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Skip Tour
                </Button>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-muted">
        <div 
          className="h-1 bg-foreground transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          
          {/* Tour Step Content */}
          <div className="bg-background rounded-lg border border-border p-6 lg:p-8">
            <div className="text-center mb-6">
              <div className="flex justify-center mb-4">
                <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center text-foreground">
                  {currentTourStep.icon}
                </div>
              </div>
              
              <h1 className="text-2xl md:text-3xl font-normal tracking-tight text-foreground mb-3">
                {currentTourStep.title}
              </h1>
              
              <p className="text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                {currentTourStep.description}
              </p>
            </div>

            {/* Highlight Box */}
            {currentTourStep.highlight && (
              <div className="bg-muted border border-border rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-foreground mt-0.5 flex-shrink-0" />
                  <p className="text-foreground text-sm font-medium">
                    {currentTourStep.highlight}
                  </p>
                </div>
              </div>
            )}

            {/* Interactive Demo Area */}
            <div className="bg-muted rounded-lg p-6 mb-6 min-h-[200px] flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-background rounded-lg flex items-center justify-center mb-3 mx-auto border border-border">
                  <Play className="w-6 h-6 text-foreground" />
                </div>
                <p className="text-muted-foreground mb-4 text-sm">
                  Interactive demo preview
                </p>
                {currentTourStep.action && (
                  <Tooltip content={`Try ${currentTourStep.action.text.toLowerCase()} - opens an interactive preview`} position="top">
                    <Button
                      onClick={currentTourStep.action.onClick}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      {currentTourStep.action.text}
                      <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Tooltip>
                )}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </Button>

              <div className="flex items-center gap-2">
                {tourSteps.map((_, index) => (
                  <Tooltip 
                    key={index}
                    content={`Jump to step ${index + 1}: ${tourSteps[index].title}`}
                    position="top"
                    variant="default"
                    size="sm"
                  >
                    <button
                      onClick={() => setCurrentStep(index)}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        index === currentStep 
                          ? 'bg-foreground' 
                          : index < currentStep 
                            ? 'bg-muted-foreground' 
                            : 'bg-border'
                      }`}
                    />
                  </Tooltip>
                ))}
              </div>

              {currentStep < tourSteps.length - 1 ? (
                <Button
                  onClick={handleNext}
                  className="flex items-center gap-2"
                >
                  Next Step
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleComplete}
                  className="flex items-center gap-2"
                >
                  Start Working
                  <ArrowRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground mb-4">
              Ready to dive in? Choose your path:
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/app/workspace">
                <Tooltip 
                  content="Browse and interact with your available AI employees" 
                  position="top"
                  variant="default"
                  size="sm"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Users className="w-4 h-4" />
                    Meet AI Team
                  </Button>
                </Tooltip>
              </Link>
              <Link to="/dashboard">
                <Tooltip 
                  content="View your workspace dashboard with analytics and task management" 
                  position="top"
                  variant="default"
                  size="sm"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <BarChart3 className="w-4 h-4" />
                    View Dashboard
                  </Button>
                </Tooltip>
              </Link>
              <Link to="/demo">
                <Tooltip 
                  content="Schedule a personal demo to learn advanced features" 
                  position="top"
                  variant="default"
                  size="sm"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    Book Help Call
                  </Button>
                </Tooltip>
              </Link>
                        </div>
          </div>
        </div>
      </div>
    </div>
  );
};
