import { Button } from "@/components/ui/button";
import { ChevronRight, Phone, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

interface TalkToSalesButtonProps {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
  className?: string;
  showIcon?: boolean;
  href?: string;
  onClick?: () => void;
}

export function TalkToSalesButton({ 
  variant = "default", 
  size = "lg", 
  className = "",
  showIcon = true,
  href = "/contact/sales",
  onClick
}: TalkToSalesButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  const buttonContent = (
    <Button 
      className={`group relative overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-lg ${className}`} 
      size={size}
      variant={variant}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {/* Background gradient animation */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Content container */}
      <div className="relative z-10 flex items-center gap-2">
        {/* Phone icon that appears on hover */}
        {showIcon && (
          <div className="flex items-center transition-all duration-300">
            <Phone 
              size={16} 
              className={`transition-all duration-300 ${
                isHovered ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0'
              }`}
              strokeWidth={2}
            />
            <MessageCircle 
              size={16} 
              className={`transition-all duration-300 ${
                isHovered ? 'translate-x-4 opacity-0' : 'translate-x-0 opacity-100'
              }`}
              strokeWidth={2}
            />
          </div>
        )}
        
        {/* Text with slide animation */}
        <span className="relative overflow-hidden">
          <span className={`block transition-transform duration-300 ${
            isHovered ? '-translate-y-full' : 'translate-y-0'
          }`}>
            Talk to Sales
          </span>
          <span className={`absolute inset-0 flex items-center transition-transform duration-300 ${
            isHovered ? 'translate-y-0' : 'translate-y-full'
          }`}>
            Let's Connect
          </span>
        </span>
        
        {/* Arrow that moves on hover */}
        <div className="relative">
          <ChevronRight 
            size={16} 
            strokeWidth={2} 
            className={`transition-all duration-300 ${
              isHovered ? 'translate-x-1 scale-110' : 'translate-x-0 scale-100'
            }`}
            aria-hidden="true" 
          />
        </div>
      </div>
      
      {/* Shine effect */}
      <div className="absolute inset-0 -top-1 -bottom-1 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12" />
    </Button>
  );

  // If href is provided, wrap in Link, otherwise return button directly
  return href ? (
    <Link to={href} className="inline-block">
      {buttonContent}
    </Link>
  ) : (
    buttonContent
  );
}

// Alternative compact version
export function TalkToSalesButtonCompact({ 
  className = "",
  onClick,
  href = "/contact/sales"
}: { 
  className?: string;
  onClick?: () => void;
  href?: string;
}) {
  const buttonContent = (
    <Button 
      className={`group relative overflow-hidden bg-black hover:bg-gray-800 transition-all duration-300 hover:scale-105 hover:shadow-lg border-0 text-white px-2 py-1 text-xs ${className}`}
      size="sm"
      onClick={onClick}
    >
      <span className="font-medium">Talk to Sales</span>
      <ChevronRight 
        size={12} 
        strokeWidth={2} 
        className="ml-1 transition-transform duration-300 group-hover:translate-x-1" 
      />
      
      {/* Subtle shine effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
    </Button>
  );

  // If href is provided and no custom onClick, wrap in Link
  return href && !onClick ? (
    <Link to={href} className="inline-block">
      {buttonContent}
    </Link>
  ) : (
    buttonContent
  );
}

// CTA variant with enhanced styling
export function TalkToSalesButtonCTA({ 
  className = "",
  onClick,
  href = "/contact/sales"
}: { 
  className?: string;
  onClick?: () => void;
  href?: string;
}) {
  const buttonContent = (
    <div className={`relative ${className}`}>
      {/* Glow effect background */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-300" />
      
      <Button 
        className="group relative bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 transition-all duration-300 hover:scale-105 hover:shadow-2xl border-0 text-white font-semibold"
        size="lg"
        onClick={onClick}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <Phone size={18} className="group-hover:rotate-12 transition-transform duration-300" strokeWidth={2} />
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse group-hover:scale-125 transition-transform duration-300" />
          </div>
          
          <span className="text-lg">Talk to Sales Team</span>
          
          <ChevronRight 
            size={18} 
            strokeWidth={2} 
            className="transition-all duration-300 group-hover:translate-x-2 group-hover:scale-110" 
          />
        </div>
        
        {/* Multiple shine effects */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 skew-x-12" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700 delay-200 skew-x-12" />
      </Button>
    </div>
  );

  // If href is provided and no custom onClick, wrap in Link
  return href && !onClick ? (
    <Link to={href} className="inline-block">
      {buttonContent}
    </Link>
  ) : (
    buttonContent
  );
}
