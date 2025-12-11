import React from 'react';

interface MeeCoinIconProps {
    className?: string;
    size?: number;
}

const MeeCoinIcon: React.FC<MeeCoinIconProps> = ({ className = "", size = 24 }) => {
    return (
        <svg 
            width={size} 
            height={size} 
            viewBox="0 0 32 32" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            {/* Outer Coin Circle with Gradient Definition */}
            <defs>
                <linearGradient id="coinGradient" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#2563EB" /> {/* blue-600 */}
                    <stop offset="1" stopColor="#4F46E5" /> {/* indigo-600 */}
                </linearGradient>
                <linearGradient id="mGradient" x1="10" y1="10" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FFFFFF" />
                    <stop offset="1" stopColor="#E0E7FF" />
                </linearGradient>
            </defs>
            
            {/* Coin Background */}
            <circle cx="16" cy="16" r="15" fill="url(#coinGradient)" stroke="#DBEAFE" strokeWidth="1.5"/>
            
            {/* The "M" Logo Symbol - Stylized Chain Link */}
            <path 
                d="M10 13V19C10 20.1 10.9 21 12 21H20C21.1 21 22 20.1 22 19V13M10 13L16 18L22 13M10 13L16 8L22 13" 
                stroke="white" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                strokeLinejoin="round"
            />
            
            {/* Shine/Reflection effect */}
            <path d="M16 4C10 4 5 8 5 16" stroke="white" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round"/>
        </svg>
    );
};

export default MeeCoinIcon;