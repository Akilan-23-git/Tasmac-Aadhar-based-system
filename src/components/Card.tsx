import React from 'react';
import { cn } from '../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className, ...props }) => {
  return (
    <div 
      className={cn(
        "bg-bg-surface border border-border rounded-xl p-5 shadow-sm transition-all hover:shadow-md",
        className
      )} 
      {...props}
    >
      {children}
    </div>
  );
};
