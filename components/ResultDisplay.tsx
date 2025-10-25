import React from 'react';
import type { Product, RoomDimensions } from '../types';
import { RefreshIcon, ShoppingCartIcon, DimensionsIcon } from './IconComponents';
import { InteractiveResultImage } from './InteractiveResultImage';

interface ResultDisplayProps {
  originalImage: string;
  redesignedImage: string;
  products: Product[];
  estimatedDimensions: RoomDimensions | null;
  onStartOver: () => void;
}

const ProductListItem: React.FC<{ product: Product }> = ({ product }) => (
    <li className="flex items-center justify-between gap-4 p-3 bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{product.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{product.store} - <span className="font-medium text-gray-600 dark:text-gray-300">{product.price}</span></p>
        </div>
        <a
            href={product.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 font-semibold py-1.5 px-3 rounded-md hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors text-xs"
        >
            <ShoppingCartIcon className="w-4 h-4" />
            Shop
        </a>
    </li>
);

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ originalImage, redesignedImage, products, estimatedDimensions, onStartOver }) => {
  return (
    <div className="w-full max-w-7xl mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl">Your Room Makeover is Complete!</h2>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
          Hover over the redesigned image to see products and bring your new style to life.
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        <div className="flex flex-col items-center">
          <h3 className="text-xl font-bold mb-3 text-gray-700 dark:text-gray-300">Before</h3>
          <img src={originalImage} alt="Original Room" className="rounded-xl shadow-2xl w-full object-cover aspect-video" />
        </div>
        <div className="flex flex-col items-center">
          <h3 className="text-xl font-bold mb-3 text-gray-700 dark:text-gray-300">After (Interactive)</h3>
          <InteractiveResultImage src={redesignedImage} products={products} />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {estimatedDimensions && (
              <div>
                  <h3 className="text-2xl font-bold text-center md:text-left mb-4 text-gray-800 dark:text-white flex items-center gap-2 justify-center md:justify-start">
                      <DimensionsIcon className="w-6 h-6" />
                      Estimated Room Size
                  </h3>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow text-center">
                      <p className="text-gray-600 dark:text-gray-300">
                          <span className="font-bold">{estimatedDimensions.length} ft</span> length x <span className="font-bold">{estimatedDimensions.width} ft</span> width x <span className="font-bold">{estimatedDimensions.height} ft</span> height
                      </p>
                      <p className="text-xs text-gray-400 mt-1">*All measurements are AI-generated estimates.</p>
                  </div>
              </div>
          )}

          <div>
            <h3 className="text-2xl font-bold text-center md:text-left mb-4 text-gray-800 dark:text-white">Shop The Look</h3>
            {products.length > 0 ? (
              <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {products.map((product, index) => (
                  <ProductListItem key={index} product={product} />
                ))}
              </ul>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400">No specific products were identified, but enjoy your new room design!</p>
            )}
          </div>
      </div>


      <div className="text-center mt-12">
        <button
          onClick={onStartOver}
          className="inline-flex items-center gap-2 bg-indigo-600 text-white font-bold py-3 px-8 rounded-lg shadow-md hover:bg-indigo-700 transition-colors"
        >
          <RefreshIcon className="w-5 h-5"/>
          Start a New Makeover
        </button>
      </div>
    </div>
  );
};
