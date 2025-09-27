import React from 'react';
import { Heart } from 'lucide-react';

export const LoadingSpinner = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-pulse mb-4">
          <Heart className="h-12 w-12 text-red-600 mx-auto animate-bounce" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">BloodBridge</h2>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  );
};