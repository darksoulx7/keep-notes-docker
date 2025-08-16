import React from 'react';
import { Skeleton } from './Skeleton';

export function NotesSkeleton({ count = 6 }) {
  return (
    <div className="masonry-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="break-inside-avoid mb-4">
          <div className="bg-card border rounded-lg p-4 space-y-3">
            {/* Title skeleton */}
            <Skeleton className="h-5 w-3/4" />
            
            {/* Content skeleton with varying heights */}
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              {i % 3 === 0 && <Skeleton className="h-4 w-4/5" />}
              {i % 2 === 0 && <Skeleton className="h-4 w-2/3" />}
            </div>
            
            {/* Footer skeleton */}
            <div className="flex justify-between items-center pt-2">
              <Skeleton className="h-3 w-16" />
              <div className="flex space-x-2">
                <Skeleton className="h-6 w-6 rounded" />
                <Skeleton className="h-6 w-6 rounded" />
                <Skeleton className="h-6 w-6 rounded" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function NotesGridSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full max-w-2xl rounded-2xl" />
      </div>
      
      {/* Notes grid skeleton */}
      <NotesSkeleton count={8} />
    </div>
  );
}