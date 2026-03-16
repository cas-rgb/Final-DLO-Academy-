import React from 'react';

interface SkeletonProps {
    className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
    return (
        <div className={`animate-pulse bg-gray-200 rounded ${className}`}></div>
    );
};

export const CourseCardSkeleton: React.FC = () => {
    return (
        <div className="bg-white border border-gray-200 rounded-none overflow-hidden h-full">
            <Skeleton className="aspect-video w-full rounded-none" />
            <div className="p-4 flex flex-col space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/4" />
                <div className="flex space-x-1">
                    <Skeleton className="h-3 w-3" />
                    <Skeleton className="h-3 w-3" />
                    <Skeleton className="h-3 w-3" />
                    <Skeleton className="h-3 w-12" />
                </div>
                <div className="mt-auto pt-2">
                    <Skeleton className="h-4 w-20" />
                </div>
            </div>
        </div>
    );
};

export const CourseHeroSkeleton: React.FC = () => {
    return (
        <div className="bg-[#1c1d1f] py-12 lg:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="lg:w-2/3 space-y-6">
                    <Skeleton className="h-4 w-32 bg-gray-700" />
                    <Skeleton className="h-10 w-full md:w-3/4 bg-gray-700" />
                    <Skeleton className="h-20 w-full bg-gray-700" />
                    <div className="flex space-x-4">
                        <Skeleton className="h-4 w-24 bg-gray-700" />
                        <Skeleton className="h-4 w-24 bg-gray-700" />
                        <Skeleton className="h-4 w-24 bg-gray-700" />
                    </div>
                </div>
            </div>
        </div>
    );
};
