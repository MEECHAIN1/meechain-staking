import React from 'react';
import { Milestone } from '../types';
import { translations } from '../translations';
import { Check, Lock, Gem } from 'lucide-react';

interface JourneyTimelineProps {
    currentDays: number;
    milestones: Milestone[];
    onMint: (index: number) => void;
    lang: 'en' | 'th';
    isMinting: boolean;
}

const JourneyTimeline: React.FC<JourneyTimelineProps> = ({ currentDays, milestones, onMint, lang, isMinting }) => {
    const t = translations[lang];

    // Calculate progress percentage (max 180 days for full bar)
    const maxDays = 180;
    const progressPercent = Math.min((currentDays / maxDays) * 100, 100);

    return (
        <div className="relative pt-8 pb-4 px-2">
            {/* Main Progress Bar Background */}
            <div className="absolute top-1/2 left-0 w-full h-3 bg-gray-100 rounded-full -translate-y-1/2"></div>
            
            {/* Active Progress Bar */}
            <div 
                className="absolute top-1/2 left-0 h-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full -translate-y-1/2 transition-all duration-1000 ease-out shadow-sm"
                style={{ width: `${progressPercent}%` }}
            >
                {/* Current Position Marker */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-20">
                    <div className="relative group">
                         <div className="w-5 h-5 bg-white border-4 border-indigo-600 rounded-full shadow-lg"></div>
                         <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap opacity-100 transition-opacity">
                            {currentDays} {t.days}
                            <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-gray-900"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Milestones Nodes */}
            <div className="relative z-10 flex justify-between w-full">
                {/* Start Node (0 Days) */}
                <div className="flex flex-col items-center">
                    <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-sm mb-2"></div>
                    <span className="text-xs text-gray-400 font-medium">Start</span>
                </div>

                {milestones.map((m, idx) => {
                    const isReached = currentDays >= m.day;
                    const isMinted = m.isMinted;
                    // Calculate position roughly based on day count relative to 180
                    // But for Flexbox 'justify-between' we might need absolute positioning for accuracy
                    // For this UI, let's use absolute positioning based on percentage
                    const leftPos = (m.day / maxDays) * 100;
                    
                    return (
                        <div 
                            key={idx} 
                            className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center group"
                            style={{ left: `${leftPos}%`, transform: 'translate(-50%, -50%)' }}
                        >
                            {/* Card / Node */}
                            <div className={`
                                relative flex flex-col items-center transition-all duration-300
                                ${isReached ? 'mt-[-80px] scale-110' : 'mt-[-60px] opacity-70 grayscale'}
                            `}>
                                {/* Badge/NFT Icon */}
                                <div className={`
                                    w-12 h-12 rounded-xl border-2 flex items-center justify-center shadow-md mb-2 bg-white
                                    ${isReached ? (isMinted ? 'border-yellow-400 shadow-yellow-200' : 'border-blue-500 shadow-blue-200 animate-pulse') : 'border-gray-200'}
                                `}>
                                    {isMinted ? <Check size={20} className="text-yellow-500" /> : 
                                     !isReached ? <Lock size={18} className="text-gray-300" /> : 
                                     <Gem size={20} className="text-blue-500" />
                                    }
                                </div>

                                {/* Label */}
                                <div className="text-center bg-white/90 backdrop-blur-sm p-1 rounded-lg border border-gray-100 shadow-sm">
                                    <div className={`text-[10px] font-bold uppercase tracking-wider ${isReached ? 'text-blue-700' : 'text-gray-400'}`}>
                                        {m.day} {t.days}
                                    </div>
                                    <div className="text-[10px] font-semibold text-gray-600">{m.multiplier}</div>
                                </div>

                                {/* Action Button */}
                                {isReached && !isMinted && (
                                    <button 
                                        onClick={() => onMint(idx)}
                                        disabled={isMinting}
                                        className="absolute -bottom-8 px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-bold rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all z-50 whitespace-nowrap"
                                    >
                                        {t.mintNft}
                                    </button>
                                )}
                                
                                {isMinted && (
                                    <div className="absolute -bottom-8 px-2 py-0.5 bg-yellow-50 text-yellow-700 border border-yellow-200 text-[10px] font-bold rounded-full whitespace-nowrap flex items-center gap-1">
                                        <Check size={8} /> {t.minted}
                                    </div>
                                )}
                            </div>

                            {/* Dot on line */}
                            <div className={`
                                w-4 h-4 rounded-full border-2 z-10 transition-colors
                                ${isReached ? 'bg-blue-600 border-white shadow-md' : 'bg-gray-200 border-white'}
                            `}></div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default JourneyTimeline;