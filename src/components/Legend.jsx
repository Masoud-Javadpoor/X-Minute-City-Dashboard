import React from 'react';
import { getLegendColors } from '../utils/colorScales';

/**
 * Full-width horizontal legend component
 */
const Legend = ({ colorPalette, dataRange, title }) => {
  const colors = getLegendColors(colorPalette, 7);
  const [min, max] = dataRange;

  return (
    <div className="flex flex-col gap-1 w-full">
      {title && <span className="text-[10px] font-medium text-gray-600">{title}</span>}
      
      <div className="flex items-center gap-2 w-full">
        {/* Min label */}
        <span className="text-[9px] text-gray-500 whitespace-nowrap">{min.toFixed(1)}</span>
        
        {/* Horizontal color bar - full width */}
        <div className="flex h-3 flex-1 rounded-sm overflow-hidden border border-gray-300">
          {colors.map((color, idx) => (
            <div
              key={idx}
              className="flex-1"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        
        {/* Max label */}
        <span className="text-[9px] text-gray-500 whitespace-nowrap">{max.toFixed(1)}</span>
      </div>
    </div>
  );
};

export default Legend;

