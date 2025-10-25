
import React, { useState, useEffect } from 'react';

const loadingMessages = [
  "Consulting with our virtual interior designers...",
  "Finding the perfect furniture pieces...",
  "Rendering your beautiful new room...",
  "Adding the finishing touches...",
  "Almost there! Your dream room is coming to life."
];

export const Loader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-500"></div>
      <h2 className="mt-6 text-xl font-semibold text-gray-700 dark:text-gray-200">Generating Your Redesign...</h2>
      <p className="mt-2 text-gray-500 dark:text-gray-400">{loadingMessages[messageIndex]}</p>
    </div>
  );
};
