import React, { useState } from 'react';
import { Star, Send } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dotted-dialog';
import { finetuningDataService, UserFeedback } from '@/services/finetuningDataCollection';

interface TaskFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskId: string;
  taskTitle: string;
  aiEmployeeName: string;
  onFeedbackSubmitted?: (feedback: UserFeedback) => void;
}

export const TaskFeedbackModal: React.FC<TaskFeedbackModalProps> = ({
  isOpen,
  onClose,
  taskId,
  taskTitle,
  aiEmployeeName,
  onFeedbackSubmitted
}) => {
  const [rating, setRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [comments, setComments] = useState('');
  const [corrections, setCorrections] = useState('');
  const [wouldUseAgain, setWouldUseAgain] = useState<boolean>(true);
  const [improvements, setImprovements] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const improvementOptions = [
    'Faster execution',
    'More detailed analysis',
    'Better data sources',
    'Clearer explanations',
    'More actionable recommendations',
    'Better visualizations',
    'More comprehensive research',
    'Better tool integration'
  ];

  const handleImprovementToggle = (improvement: string) => {
    setImprovements(prev => 
      prev.includes(improvement)
        ? prev.filter(i => i !== improvement)
        : [...prev, improvement]
    );
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      alert('Please provide a rating before submitting');
      return;
    }

    setIsSubmitting(true);

    const feedback: UserFeedback = {
      rating: rating as 1 | 2 | 3 | 4 | 5,
      comments: comments.trim() || undefined,
      corrections: corrections.trim() || undefined,
      wouldUseAgain,
      improvementSuggestions: improvements.length > 0 ? improvements : undefined
    };

    try {
      // Complete data collection with feedback
      const collectedData = finetuningDataService.completeDataCollection(taskId, feedback);
      
      if (collectedData) {
        console.log('Training data collected:', collectedData);
      }

      onFeedbackSubmitted?.(feedback);
      onClose();
      
      // Reset form
      setRating(0);
      setComments('');
      setCorrections('');
      setWouldUseAgain(true);
      setImprovements([]);
      
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRatingText = (rating: number) => {
    switch (rating) {
      case 1: return 'Poor';
      case 2: return 'Below Average';
      case 3: return 'Average';
      case 4: return 'Good';
      case 5: return 'Excellent';
      default: return '';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Star className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Task Feedback</h2>
                <p className="text-sm text-gray-600">{aiEmployeeName} • {taskTitle}</p>
              </div>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto max-h-[calc(90vh-120px)] space-y-6 p-1">
          {/* Rating Section */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-3 block">
              How would you rate the overall quality of this task execution?
            </label>
            <div className="flex items-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-1"
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= (hoveredRating || rating)
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            {(hoveredRating || rating) > 0 && (
              <p className="text-sm text-gray-600">
                {getRatingText(hoveredRating || rating)}
              </p>
            )}
          </div>

          {/* Would Use Again */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-3 block">
              Would you use this AI employee for similar tasks in the future?
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="wouldUseAgain"
                  checked={wouldUseAgain === true}
                  onChange={() => setWouldUseAgain(true)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Yes</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="wouldUseAgain"
                  checked={wouldUseAgain === false}
                  onChange={() => setWouldUseAgain(false)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">No</span>
              </label>
            </div>
          </div>

          {/* Comments */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-2 block">
              Additional Comments (Optional)
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="What did you like or dislike about this task execution?"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
              rows={3}
            />
          </div>

          {/* Corrections */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-2 block">
              Corrections or Improvements (Optional)
            </label>
            <textarea
              value={corrections}
              onChange={(e) => setCorrections(e.target.value)}
              placeholder="Any specific corrections or improvements you'd suggest?"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
              rows={3}
            />
          </div>

          {/* Improvement Suggestions */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-3 block">
              What areas could be improved? (Select all that apply)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {improvementOptions.map((option) => (
                <label key={option} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={improvements.includes(option)}
                    onChange={() => handleImprovementToggle(option)}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Data Collection Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-800">
              <strong>Privacy Notice:</strong> Your feedback helps improve our AI employees through machine learning. 
              Task execution data and feedback are collected to enhance future performance. 
              No personal information is stored with this data.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={rating === 0 || isSubmitting}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Submit Feedback
              </>
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
