
import React from 'react';
import type { InputMode } from '../types';
import { UploadIcon, CameraIcon } from './IconComponents';

interface InputSelectorProps {
  onSelect: (mode: InputMode) => void;
}

export const InputSelector: React.FC<InputSelectorProps> = ({ onSelect }) => {
  return (
    <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl">
            Welcome to Your Dream Room
        </h2>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
            Start by providing an image of your space. How would you like to begin?
        </p>
        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <button
                onClick={() => onSelect('upload')}
                className="group w-full sm:w-64 flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-gray-700 transition-all duration-300 ease-in-out transform hover:-translate-y-1"
            >
                <UploadIcon className="h-12 w-12 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors"/>
                <span className="mt-4 text-lg font-semibold text-gray-700 dark:text-gray-200">Upload Photo/Video</span>
                <span className="mt-1 text-sm text-gray-500 dark:text-gray-400">From your device</span>
            </button>
            <button
                onClick={() => onSelect('live')}
                className="group w-full sm:w-64 flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-gray-700 transition-all duration-300 ease-in-out transform hover:-translate-y-1"
            >
                <CameraIcon className="h-12 w-12 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors"/>
                <span className="mt-4 text-lg font-semibold text-gray-700 dark:text-gray-200">Use Live Camera</span>
                <span className="mt-1 text-sm text-gray-500 dark:text-gray-400">Capture a new image</span>
            </button>
        </div>
    </div>
  );
};
