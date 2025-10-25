import React from 'react';
import type { Product } from '../types';
import { PlusIcon } from './IconComponents';

interface InteractiveResultImageProps {
  src: string;
  products: Product[];
}

export const InteractiveResultImage: React.FC<InteractiveResultImageProps> = ({ src, products }) => {
  return (
    <div className="relative w-full rounded-xl shadow-2xl overflow-hidden group/container aspect-video">
      <img src={src} alt="Redesigned Room" className="w-full h-full object-cover" />
      {products.map((product, index) => {
        const { x_min, y_min, x_max, y_max } = product.boundingBox;
        const width = (x_max - x_min) * 100;
        const height = (y_max - y_min) * 100;
        const left = x_min * 100;
        const top = y_min * 100;

        const highlightStyle: React.CSSProperties = {};
        if (product.silhouette && product.silhouette.length > 2) {
          const polygonValue = product.silhouette.map(p => `${p.x}% ${p.y}%`).join(', ');
          highlightStyle.clipPath = `polygon(${polygonValue})`;
        }

        return (
          <div
            key={index}
            className="absolute group"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: `${width}%`,
              height: `${height}%`,
            }}
          >
            <a
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute inset-0 z-20"
              aria-label={`Shop ${product.name}`}
            />
            {/* Hotspot Indicator */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center transition-opacity duration-300 group-hover:opacity-0">
                <div className="absolute w-6 h-6 bg-indigo-600/50 rounded-full animate-pulse"></div>
                <PlusIcon className="w-4 h-4 text-white"/>
            </div>

            {/* Hover Highlight Effect */}
            <div 
              className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_0_30px_10px_rgba(99,102,241,0.5)] z-10"
              style={highlightStyle}
            ></div>
            
            {/* Tooltip */}
            <div
              className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 w-max max-w-xs
                         p-2.5 bg-gray-900 text-white text-xs rounded-lg shadow-lg 
                         opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-30"
            >
              <p className="font-bold whitespace-nowrap">{product.name}</p>
              <p className="text-gray-300">{product.store} - <span className="font-semibold text-white">{product.price}</span></p>
              <div 
                className="absolute left-1/2 -translate-x-1/2 top-full
                           w-0 h-0
                           border-x-4 border-x-transparent
                           border-t-4 border-t-gray-900"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};