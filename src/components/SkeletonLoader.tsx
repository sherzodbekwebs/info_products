import React from 'react';

export const SkeletonCard: React.FC = () => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-pulse">
      <div className="w-full h-48 bg-slate-100 dark:bg-slate-800 rounded-xl" />
      <div className="space-y-2">
        <div className="w-2/3 h-4 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="w-full h-5 bg-slate-200 dark:bg-slate-800 rounded" />
      </div>
      <div className="space-y-2 pt-2">
        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800/60 rounded" />
        <div className="w-4/5 h-3 bg-slate-100 dark:bg-slate-800/60 rounded" />
      </div>
      <div className="flex gap-2 pt-2">
        <div className="w-1/2 h-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="w-1/2 h-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      </div>
    </div>
  );
};

export const SkeletonGrid: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
};
