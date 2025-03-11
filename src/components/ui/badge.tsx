// src/components/ui/badge.tsx
import React from "react";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "destructive" | "success" | "warning" | "outline";
  size?: "default" | "sm";
}

export const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className = "", variant = "default", size = "default", ...props }, ref) => {
    const baseStyles = "inline-flex items-center font-medium rounded-full";
    
    const variantStyles = {
      default: "bg-gray-100 text-gray-800",
      destructive: "bg-red-100 text-red-800",
      success: "bg-green-100 text-green-800", 
      warning: "bg-yellow-100 text-yellow-800",
      outline: "border border-gray-200 text-gray-800"
    };

    const sizeStyles = {
      default: "px-3 py-1 text-xs",
      sm: "px-2 py-0.5 text-xs"
    };

    return (
      <div
        ref={ref}
        className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";