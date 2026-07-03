import React from 'react';
import { cn } from '../lib/utils';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div className={cn("animate-shimmer bg-gradient-to-r from-text/5 via-text/10 to-text/5 bg-[length:200%_100%] rounded", className)} />
  );
};

export const CardSkeleton: React.FC = () => (
  <div className="bg-white border border-text/5 rounded-2xl p-6 space-y-4">
    <Skeleton className="h-6 w-1/3" />
    <Skeleton className="h-24 w-full" />
    <div className="flex gap-4">
      <Skeleton className="h-10 flex-1" />
      <Skeleton className="h-10 flex-1" />
    </div>
  </div>
);

export const TableSkeleton: React.FC = () => (
  <div className="space-y-4">
    {[1, 2, 3, 4, 5].map((i) => (
      <div key={i} className="flex gap-4 border-b border-text/5 pb-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-8 w-20" />
      </div>
    ))}
  </div>
);
