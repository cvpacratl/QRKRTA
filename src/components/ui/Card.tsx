import React from 'react';
import { cn } from '../../lib/cn';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  onClick,
  hoverEffect = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-white border border-slate-100 rounded-3xl p-6 shadow-sm transition-all',
        hoverEffect && 'hover:shadow-md hover:border-slate-200 cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
};
