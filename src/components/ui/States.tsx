import React from 'react';
import { AlertCircle, RefreshCw, FolderOpen } from 'lucide-react';
import { Button } from './Button';

/**
 * Reusable primitive shimmer block that implements hardware-accelerated 
 * gradient-slide animation defined in our theme settings.
 */
export const ShimmerBlock: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div 
      className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800/80 bg-gradient-to-r from-slate-100 via-slate-200/60 to-slate-100 dark:from-slate-800/80 dark:via-slate-700/50 dark:to-slate-800/80 bg-[length:200%_100%] animate-shimmer ${className}`} 
    />
  );
};

export const ShimmerCard: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div 
          key={i} 
          className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-xs flex flex-col justify-between h-[370px] overflow-hidden"
        >
          <div className="space-y-4">
            {/* Header image box skeleton */}
            <ShimmerBlock className="w-full h-40 rounded-xl" />
            
            {/* Tag pills skeletons */}
            <div className="flex gap-2">
              <ShimmerBlock className="w-16 h-5 rounded-full" />
              <ShimmerBlock className="w-24 h-5 rounded-full" />
            </div>
            
            {/* Title skeleton */}
            <ShimmerBlock className="h-5.5 rounded-md w-3/4" />
            
            {/* Description lines skeletons */}
            <div className="space-y-2">
              <ShimmerBlock className="h-3.5 rounded-md w-full" />
              <ShimmerBlock className="h-3.5 rounded-md w-5/6" />
            </div>
          </div>
          
          {/* Footer controls skeletons */}
          <div className="pt-4 flex justify-between items-center border-t border-slate-100 dark:border-slate-800/60">
            <ShimmerBlock className="h-3.5 rounded-md w-1/4" />
            <ShimmerBlock className="h-9 rounded-xl w-24" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const ShimmerList: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div 
          key={i} 
          className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xs"
        >
          <div className="flex items-center gap-4 grow">
            {/* Leading round avatar/icon placeholder */}
            <ShimmerBlock className="w-10 h-10 rounded-full shrink-0" />
            
            {/* Text details skeletons */}
            <div className="space-y-2 grow max-w-lg">
              <ShimmerBlock className="h-4 rounded-md w-2/3" />
              <ShimmerBlock className="h-3 rounded-md w-1/2" />
            </div>
          </div>
          
          {/* Action pill placeholder */}
          <ShimmerBlock className="h-7 rounded-lg w-20 shrink-0 ml-4" />
        </div>
      ))}
    </div>
  );
};

export const ShimmerTable: React.FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="border border-slate-200/60 dark:border-slate-800/60 rounded-2xl overflow-hidden shadow-xs bg-white dark:bg-slate-900">
      {/* Table Head row shimmer */}
      <div className="bg-slate-50 dark:bg-slate-800/40 p-4 border-b border-slate-200/60 dark:border-slate-800/60 flex justify-between gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <ShimmerBlock key={i} className="h-4 rounded-md w-1/5" />
        ))}
      </div>
      
      {/* Table Body rows shimmer */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex justify-between gap-4 items-center">
            {Array.from({ length: cols }).map((_, j) => (
              <ShimmerBlock 
                key={j} 
                className={`h-4 rounded-md ${
                  j === 0 ? 'w-1/4' : j === 1 ? 'w-1/3' : j === 2 ? 'w-1/5' : 'w-1/6'
                }`} 
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const ShimmerProfile: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Profile Section Shimmer */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/60 dark:border-slate-800/60 shadow-xs flex flex-col sm:flex-row items-center gap-6">
        <ShimmerBlock className="w-24 h-24 sm:w-28 sm:h-28 rounded-full shrink-0" />
        <div className="space-y-3 text-center sm:text-left grow">
          <ShimmerBlock className="h-6 rounded-md w-48 mx-auto sm:mx-0" />
          <ShimmerBlock className="h-4 rounded-md w-36 mx-auto sm:mx-0" />
          <div className="flex justify-center sm:justify-start gap-2 pt-1">
            <ShimmerBlock className="w-20 h-5 rounded-full" />
            <ShimmerBlock className="w-16 h-5 rounded-full" />
          </div>
        </div>
        <ShimmerBlock className="w-32 h-10 rounded-xl shrink-0" />
      </div>

      {/* Detail Input Forms Grid Shimmer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-xs space-y-4">
          <ShimmerBlock className="h-5 rounded-md w-1/3 mb-2" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <ShimmerBlock className="h-3 rounded-md w-1/4" />
              <ShimmerBlock className="h-10 rounded-xl w-full" />
            </div>
          ))}
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-xs space-y-4">
          <ShimmerBlock className="h-5 rounded-md w-1/3 mb-2" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <ShimmerBlock className="h-3 rounded-md w-1/4" />
              <ShimmerBlock className="h-10 rounded-xl w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ShimmerDashboard: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Metric Cards Row Shimmer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xs space-y-3">
            <div className="flex justify-between items-center">
              <ShimmerBlock className="h-4 rounded-md w-2/3" />
              <ShimmerBlock className="w-8 h-8 rounded-lg shrink-0" />
            </div>
            <ShimmerBlock className="h-8 rounded-md w-1/2" />
            <ShimmerBlock className="h-3 rounded-md w-3/4" />
          </div>
        ))}
      </div>

      {/* Main split: Visual component placeholder + Notices timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <ShimmerBlock className="h-5 rounded-md w-1/4" />
            <ShimmerBlock className="h-4 rounded-md w-20" />
          </div>
          <ShimmerBlock className="w-full h-64 rounded-xl" />
          <div className="flex gap-4">
            <ShimmerBlock className="h-10 rounded-xl grow" />
            <ShimmerBlock className="h-10 rounded-xl grow" />
          </div>
        </div>
        
        {/* Notice feed list shimmer */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xs space-y-4">
          <ShimmerBlock className="h-5 rounded-md w-1/3" />
          <div className="space-y-4 pt-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-3 items-start pb-4 border-b border-slate-100 dark:border-slate-800/50 last:border-0 last:pb-0">
                <ShimmerBlock className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 bg-orange-500" />
                <div className="space-y-1.5 grow">
                  <ShimmerBlock className="h-3.5 rounded-md w-full" />
                  <ShimmerBlock className="h-3 rounded-md w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ 
  title = "त्रुटि (Something went wrong)", 
  message, 
  onRetry 
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-2xl max-w-lg mx-auto my-6">
      <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 flex items-center justify-center mb-3">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h4 className="text-base font-bold text-red-900 dark:text-red-200 mb-1">{title}</h4>
      <p className="text-sm text-red-700 dark:text-red-300 mb-4">{message}</p>
      {onRetry && (
        <Button variant="danger" size="sm" onClick={onRetry} leftIcon={<RefreshCw className="w-4 h-4" />}>
          पुनः प्रयास करें (Retry)
        </Button>
      )}
    </div>
  );
};

export interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  icon = <FolderOpen className="w-8 h-8 text-slate-400 dark:text-slate-500" />
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-50/60 dark:bg-slate-900/40 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl my-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">{title}</h4>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6">{description}</p>
      {actionText && onAction && (
        <Button variant="saffron" size="md" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};

export const ScreenLoader: React.FC<{ message?: string }> = ({ message = "अरुणोदय लोड हो रहा है..." }) => {
  return (
    <div className="space-y-6 animate-fade-in py-4">
      <div className="flex flex-col items-center justify-center py-2 text-center">
        <p className="text-sm font-semibold text-orange-600 dark:text-orange-400 animate-pulse">{message}</p>
      </div>
      <ShimmerDashboard />
    </div>
  );
};

