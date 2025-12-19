"use client";

import { useEffect, useRef, useCallback } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
    Send,
    Loader,
    User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as React from "react"
import { useAIEmployeesStore } from '@/store/uiStore';
import { useWorkspace } from '@/store/workspace';

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  containerClassName?: string;
  showRing?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, containerClassName, showRing = true, ...props }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false);
    
    return (
      <div className={cn(
        "relative",
        containerClassName
      )}>
        <textarea
          className={cn(
            "flex min-h-[48px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
            "transition-all duration-200 ease-in-out",
            "placeholder:text-muted-foreground",
            "disabled:cursor-not-allowed disabled:opacity-50",
            showRing ? "focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0" : "",
            className
          )}
          ref={ref}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        
        {showRing && isFocused && (
          <motion.span 
            className="absolute inset-0 rounded-md pointer-events-none ring-2 ring-offset-0 ring-violet-500/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}

        {props.onChange && (
          <div 
            className="absolute bottom-2 right-2 opacity-0 w-2 h-2 bg-violet-500 rounded-full"
            style={{
              animation: 'none',
            }}
            id="textarea-ripple"
          />
        )}
      </div>
    )
  }
)
Textarea.displayName = "Textarea"

interface AnimatedAIInlineChatProps {
    compact?: boolean;
    onMessage?: (message: string) => void;
    placeholder?: string;
}

export const AnimatedAIInlineChat: React.FC<AnimatedAIInlineChatProps> = ({ 
    compact = false,
    onMessage,
    placeholder: customPlaceholder
}) => {
    const [value, setValue] = useState("");
    const [isTypewriting] = useState(false);
    const [isRerunLoading] = useState(false);
    const [showEmployeeMenu, setShowEmployeeMenu] = useState(false);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const { employees, selectedEmployee, selectEmployee } = useAIEmployeesStore();
    const { createTaskFromChat } = useWorkspace();

    // Simple direct height adjustment function
    const adjustTextareaHeight = useCallback((textarea: HTMLTextAreaElement) => {
        textarea.style.height = 'auto';
        const scrollHeight = textarea.scrollHeight;
        const maxHeight = 200; // Increased maximum height for more text
        const newHeight = Math.max(24, Math.min(scrollHeight + 1, maxHeight));
        textarea.style.height = `${newHeight}px`;
        
        // Enable scrolling when content exceeds max height
        if (scrollHeight > maxHeight) {
            textarea.style.overflowY = 'auto';
        } else {
            textarea.style.overflowY = 'hidden';
        }
    }, []);

    // Handle keyboard input
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (!isTypewriting && !isRerunLoading) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
            } else if (e.key === 'ArrowUp') {
                // Handle history navigation if needed
            } else if (e.key === 'Escape') {
                if (showEmployeeMenu) {
                    setShowEmployeeMenu(false);
                }
            }
        }
    };

    // Adjust height whenever value changes
    useEffect(() => {
        if (textareaRef.current) {
            const textarea = textareaRef.current;
            adjustTextareaHeight(textarea);
        }
    }, [value, adjustTextareaHeight]);

    const handleSubmit = async () => {
        if (!value.trim() || isTypewriting || isRerunLoading) return;

        try {
            const message = value.trim();
            
            if (onMessage) {
                onMessage(message);
            } else {
                // Default behavior - create task
                await createTaskFromChat(message, selectedEmployee?.id);
            }

            // Clear the input
            setValue("");
            if (textareaRef.current) {
                textareaRef.current.style.height = '24px';
            }
        } catch (error) {
            console.error('Failed to handle message:', error);
            // Still clear the input even if task creation fails
            setValue("");
            if (textareaRef.current) {
                textareaRef.current.style.height = '24px';
            }
        }
    };

    return (
        <div className={cn("w-full relative", compact ? "" : "max-w-3xl mx-auto")}>
            <motion.div 
                className="relative"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
            >
                <motion.div 
                    className="relative bg-white rounded-2xl border border-gray-200 shadow-sm"
                    initial={{ scale: 0.98 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                >
                    <AnimatePresence>
                        {showEmployeeMenu && (
                            <motion.div 
                                className="absolute left-3 right-3 bottom-full mb-1.5 backdrop-blur-xl bg-white/95 rounded-lg z-50 shadow-lg border border-gray-200 overflow-hidden"
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                transition={{ duration: 0.15 }}
                            >
                                <div className="py-0.5 bg-white/95">
                                    {employees.map((employee, index) => (
                                        <motion.div
                                            key={employee.id}
                                            className={cn(
                                                "flex items-center gap-2 px-2.5 py-1.5 text-xs transition-colors cursor-pointer font-normal tracking-tighter",
                                                selectedEmployee?.id === employee.id
                                                    ? "bg-gray-100 text-gray-900"
                                                    : "text-gray-700 hover:bg-gray-50"
                                            )}
                                            onClick={() => {
                                                selectEmployee(employee);
                                                setShowEmployeeMenu(false);
                                            }}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: index * 0.03 }}
                                        >
                                            <div className="w-4 h-4 flex items-center justify-center text-gray-600">
                                                <User className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-normal tracking-tighter">{employee.name}</div>
                                                <div className="text-gray-400 text-xs truncate">{employee.description}</div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="p-1.5">
                        <div className="flex items-center gap-2">
                            <Textarea
                                ref={textareaRef}
                                value={value}
                                onInput={(e) => {
                                    if (!isTypewriting) {
                                        const textarea = e.target as HTMLTextAreaElement;
                                        adjustTextareaHeight(textarea);
                                    }
                                }}
                                onChange={(e) => {
                                    if (!isTypewriting) {
                                        setValue(e.target.value);
                                        const textarea = e.target as HTMLTextAreaElement;
                                        adjustTextareaHeight(textarea);
                                    }
                                }}
                                onKeyDown={handleKeyDown}
                                placeholder={
                                    customPlaceholder || (
                                        isTypewriting ? "Processing..." :
                                        isRerunLoading ? "Loading..." :
                                        selectedEmployee ? `Ask ${selectedEmployee.name} anything...` : "How can I help today?"
                                    )
                                }
                                disabled={isTypewriting || isRerunLoading}
                                containerClassName="flex-1"
                                className={cn(
                                    "w-full",
                                    compact ? "px-2 py-1 text-sm" : "px-2.5 py-1.5 text-sm",
                                    "resize-none",
                                    "bg-transparent",
                                    "border-none",
                                    "text-gray-900",
                                    "focus:outline-none",
                                    "placeholder:text-gray-400",
                                    compact ? "min-h-[20px]" : "min-h-[24px]",
                                    "scrollbar-hide",
                                    (isTypewriting || isRerunLoading) && "cursor-not-allowed opacity-75"
                                )}
                                style={{
                                    overflowY: "auto",
                                }}
                                showRing={false}
                            />

                            {/* Send Button */}
                            <motion.button
                                onClick={handleSubmit}
                                disabled={!value.trim() || isTypewriting || isRerunLoading}
                                className={cn(
                                    "flex items-center justify-center",
                                    compact ? "w-6 h-6" : "w-7 h-7",
                                    "rounded-full transition-all duration-200",
                                    value.trim() && !isTypewriting && !isRerunLoading
                                        ? "bg-gray-900 text-white hover:bg-[#3a3a3a] cursor-pointer"
                                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                )}
                                whileTap={{ scale: 0.95 }}
                                whileHover={value.trim() && !isTypewriting && !isRerunLoading ? { scale: 1.05 } : {}}
                            >
                                {isTypewriting || isRerunLoading ? (
                                    <Loader className={cn("animate-spin", compact ? "w-3 h-3" : "w-3.5 h-3.5")} />
                                ) : (
                                    <Send className={cn(compact ? "w-3 h-3" : "w-3.5 h-3.5")} />
                                )}
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default AnimatedAIInlineChat;
