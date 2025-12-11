
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface ApyChartProps {
    currentApy: number;
    color?: string;
}

const ApyChart: React.FC<ApyChartProps> = ({ currentApy, color = '#2563EB' }) => {
    // We keep a history of data points for the visual graph
    const [data, setData] = useState<number[]>([]);
    const maxDataPoints = 50; // Increased density for smoothness
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    
    // Initialize with some variation around the current APY
    useEffect(() => {
        const initialData = Array.from({ length: maxDataPoints }, () => 
            currentApy + (Math.random() - 0.5) * 0.4
        );
        setData(initialData);
    }, []);

    // Listen to changes in currentApy and update the graph
    useEffect(() => {
        setData(prev => {
            const newData = [...prev, currentApy];
            if (newData.length > maxDataPoints) newData.shift();
            return newData;
        });
    }, [currentApy]);

    // Calculate Min/Max for scaling the SVG dynamically
    const min = useMemo(() => Math.min(...data) * 0.995, [data]);
    const max = useMemo(() => Math.max(...data) * 1.005, [data]);
    const range = max - min;

    // Helper to map data to SVG coordinates
    // ViewBox is 400 wide, 120 tall
    const width = 400;
    const height = 120;
    const padding = 20;

    const getCoordinates = (value: number, index: number) => {
        const x = (index / (maxDataPoints - 1)) * width;
        // Invert Y because SVG 0 is top
        const y = height - padding - ((value - min) / (range || 1)) * (height - padding * 2); 
        return [x, y];
    };

    // Generate Path D string
    const generatePath = () => {
        if (data.length === 0) return "";
        const points = data.map((val, i) => {
            const [x, y] = getCoordinates(val, i);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        });
        return `M ${points.join(' L ')}`;
    };

    // Generate Area Fill Path (closes the loop at the bottom)
    const generateAreaPath = () => {
        if (data.length === 0) return "";
        const linePath = generatePath();
        return `${linePath} L ${width},${height} L 0,${height} Z`;
    };

    const isTrendingUp = data.length > 1 && data[data.length - 1] >= data[data.length - 2];

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        // Find closest index
        const index = Math.min(maxDataPoints - 1, Math.max(0, Math.round((x / rect.width) * (maxDataPoints - 1))));
        setHoverIndex(index);
    };

    const handleMouseLeave = () => {
        setHoverIndex(null);
    };

    // Get tooltip data
    const activeDataPoint = hoverIndex !== null ? data[hoverIndex] : currentApy;
    const [activeX, activeY] = hoverIndex !== null ? getCoordinates(activeDataPoint, hoverIndex) : [0, 0];

    return (
        <div className="w-full select-none">
            {/* Header Stats */}
            <div className="flex justify-between items-end mb-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Live Rate</span>
                    </div>
                    <div className="flex items-center gap-2 transition-all duration-300">
                        <span className="text-4xl font-bold text-gray-900 tracking-tight">{activeDataPoint.toFixed(2)}%</span>
                        <div className={`flex items-center text-xs font-bold px-1.5 py-0.5 rounded ${isTrendingUp ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {isTrendingUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-[10px] text-gray-400 mb-0.5">24h Volatility</div>
                    <div className="text-xs font-medium text-gray-600 flex items-center justify-end gap-1">
                        <Activity size={12} className="text-blue-500" /> Low
                    </div>
                </div>
            </div>

            {/* The Chart */}
            <div 
                ref={containerRef}
                className="relative h-32 w-full cursor-crosshair group"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
            >
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible preserve-3d">
                    <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
                            <stop offset="100%" stopColor={color} stopOpacity="0" />
                        </linearGradient>
                        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="3" result="blur" />
                            <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                    </defs>
                    
                    {/* Area Fill */}
                    <path 
                        d={generateAreaPath()} 
                        fill="url(#chartGradient)" 
                        className="transition-all duration-300 ease-linear"
                    />

                    {/* Glowing Line */}
                    <path 
                        d={generatePath()} 
                        fill="none" 
                        stroke={color} 
                        strokeWidth="3" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        filter="url(#glow)"
                        className="opacity-60 transition-all duration-300 ease-linear"
                    />

                    {/* Main Line */}
                    <path 
                        d={generatePath()} 
                        fill="none" 
                        stroke={color} 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        className="transition-all duration-300 ease-linear drop-shadow-sm"
                    />

                    {/* Interactive Cursor */}
                    {hoverIndex !== null && (
                        <>
                            <line 
                                x1={activeX} 
                                y1={0} 
                                x2={activeX} 
                                y2={height} 
                                stroke={color} 
                                strokeWidth="1" 
                                strokeDasharray="4 4" 
                                className="opacity-50"
                            />
                            <circle 
                                cx={activeX} 
                                cy={activeY} 
                                r="4" 
                                fill="white" 
                                stroke={color} 
                                strokeWidth="2"
                                className="animate-pulse"
                            />
                        </>
                    )}
                </svg>

                {/* Tooltip Overlay */}
                {hoverIndex !== null && (
                    <div 
                        className="absolute top-0 bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg pointer-events-none transform -translate-x-1/2 -translate-y-full transition-transform"
                        style={{ left: `${(activeX / width) * 100}%`, top: `${(activeY / height) * 100}%`, marginTop: '-10px' }}
                    >
                        {data[hoverIndex].toFixed(2)}%
                        <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-gray-900"></div>
                    </div>
                )}
                
                {/* Horizontal Grid lines (Visual flair) */}
                <div className="absolute inset-0 pointer-events-none border-b border-dashed border-gray-100 top-1/2"></div>
            </div>
            
            {/* Legend / Info */}
            <div className="flex justify-between text-[10px] text-gray-400 mt-2 font-medium">
                <span>-24h</span>
                <span>-12h</span>
                <span>Now</span>
            </div>
        </div>
    );
};

export default ApyChart;
