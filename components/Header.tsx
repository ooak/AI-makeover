
import React from 'react';
import { HomeIcon } from './IconComponents';

export const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md w-full">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <HomeIcon className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            <h1 className="ml-3 text-2xl font-bold text-gray-800 dark:text-white">
              AI Room Makeover
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
};
