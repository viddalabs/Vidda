
import React from 'react';

interface Props {
    className?: string;
}

export const MountainFootprint: React.FC<Props> = ({ className = "size-6" }) => (
    <svg 
        className={className} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
    >
        {/* Suela delantera (Lugged pattern) */}
        <path 
            d="M12 2.5C9.5 2.5 7.5 4.5 7.5 7C7.5 9.5 8.5 11 9.5 12.5L8.5 16H15.5L14.5 12.5C15.5 11 16.5 9.5 16.5 7C16.5 4.5 14.5 2.5 12 2.5Z" 
            fill="currentColor" 
            fillOpacity="0.15"
            stroke="currentColor"
            strokeWidth="1.2"
        />
        {/* Detalles de tracción (Lugs) */}
        <path d="M10 5H14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M9 8H15" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M10 11H14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M11 14H13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />

        {/* Talón (Heel) */}
        <path 
            d="M9.5 19C9.5 17.5 10.5 17 12 17C13.5 17 14.5 17.5 14.5 19C14.5 20.5 13.5 21 12 21C10.5 21 9.5 20.5 9.5 19Z" 
            fill="currentColor" 
            fillOpacity="0.15"
            stroke="currentColor"
            strokeWidth="1.2"
        />
        <path d="M11 19H13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
);
