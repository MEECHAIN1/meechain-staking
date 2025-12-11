
import React, { useState, useEffect, useRef } from 'react';
import { BotState } from '../types';
import { askMeeBot } from '../services/geminiService';
import { X, Sparkles, Send } from 'lucide-react';
import { translations } from '../translations';

interface MeeBotProps {
    contextData: any;
    triggerCelebration?: boolean;
    triggerSadness?: boolean;
    customMessage?: string | null;
    mood?: 'joy' | 'proud' | 'warm' | 'inspire' | null;
    lang: 'en' | 'th';
}

// Standalone SVG Component for Reuse
export const MeeBotSVG: React.FC<{ mood: string | null | undefined, className?: string }> = ({ mood, className = "w-16 h-16" }) => {
    // Determine colors based on Mood (Simplified for SVG reuse)
    const getStyles = () => {
         switch (mood) {
            case 'joy': return { bg: 'bg-blue-100', headphones: 'text-blue-500', eyes: 'joy' };
            case 'proud': return { bg: 'bg-yellow-100', headphones: 'text-yellow-500', eyes: 'proud' };
            case 'warm': return { bg: 'bg-pink-100', headphones: 'text-pink-400', eyes: 'warm' };
            case 'inspire': return { bg: 'bg-purple-100', headphones: 'text-purple-500', eyes: 'inspire' };
            case 'sad': return { bg: 'bg-gray-200', headphones: 'text-gray-400', eyes: 'sad' };
            case 'thinking': return { bg: 'bg-indigo-100', headphones: 'text-indigo-400', eyes: 'thinking' };
            default: return { bg: 'bg-blue-50', headphones: 'text-blue-500', eyes: 'normal' };
        }
    };
    const styles = getStyles();

    return (
        <div className={`relative flex items-center justify-center rounded-full border-2 border-white shadow-lg ${styles.bg} ${className}`}>
             <div className="relative w-[75%] h-[75%]">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                    {/* Headphones */}
                    <path d="M10 50 V40 C10 20 25 5 50 5 C75 5 90 20 90 40 V50" fill="none" stroke="currentColor" strokeWidth="8" className={styles.headphones} />
                    <rect x="0" y="40" width="15" height="25" rx="5" className={styles.headphones} fill="currentColor" />
                    <rect x="85" y="40" width="15" height="25" rx="5" className={styles.headphones} fill="currentColor" />

                    {/* Head */}
                    <rect x="20" y="25" width="60" height="55" rx="15" fill="white" stroke="#E5E7EB" strokeWidth="2" />
                    
                    {/* Screen/Face */}
                    <rect x="28" y="35" width="44" height="28" rx="8" fill="#1F2937" />

                    {/* Eyes */}
                    {styles.eyes === 'sad' && (
                        <g stroke="white" strokeWidth="3" strokeLinecap="round">
                            <path d="M35 45 Q40 42 45 45" />
                            <path d="M55 45 Q60 42 65 45" />
                        </g>
                    )}
                    {styles.eyes === 'joy' && (
                        <g stroke="white" strokeWidth="3" strokeLinecap="round" fill="none">
                            <path d="M35 48 Q40 40 45 48" />
                            <path d="M55 48 Q60 40 65 48" />
                        </g>
                    )}
                    {styles.eyes === 'proud' && (
                        <g fill="#FBBF24">
                            <path d="M40 48 L42 42 L44 48 L50 48 L45 52 L47 58 L42 54 L37 58 L39 52 L34 48 Z" transform="scale(0.8) translate(10,5)" />
                            <path d="M40 48 L42 42 L44 48 L50 48 L45 52 L47 58 L42 54 L37 58 L39 52 L34 48 Z" transform="scale(0.8) translate(35,5)" />
                        </g>
                    )}
                        {styles.eyes === 'warm' && (
                        <g stroke="white" strokeWidth="3" strokeLinecap="round">
                            <path d="M35 48 L45 48" />
                            <path d="M55 48 L65 48" />
                        </g>
                    )}
                    {styles.eyes === 'inspire' && (
                            <g fill="white">
                            <circle cx="40" cy="48" r="4" />
                            <circle cx="60" cy="48" r="4" />
                            <circle cx="42" cy="46" r="1.5" fill="#A78BFA" />
                            <circle cx="62" cy="46" r="1.5" fill="#A78BFA" />
                        </g>
                    )}
                    {(styles.eyes === 'normal' || styles.eyes === 'thinking') && (
                        <g fill="white">
                            <circle cx="40" cy="48" r="3" />
                            <circle cx="60" cy="48" r="3" />
                        </g>
                    )}

                    {/* Mouth */}
                    {styles.eyes === 'sad' ? (
                            <path d="M42 58 Q50 55 58 58" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
                    ) : styles.eyes === 'joy' ? (
                            <path d="M40 55 Q50 65 60 55" fill="white" />
                    ) : (
                            <rect x="42" y="55" width="16" height="2" rx="1" fill="white" />
                    )}

                    {/* Body/Neck */}
                    <path d="M35 80 L38 90 H62 L65 80 Z" fill="#374151" />
                </svg>
             </div>
        </div>
    );
};

// Reusable Quote Component
export const MeeBotQuote: React.FC<{ text: string, mood: string, className?: string }> = ({ text, mood, className = "" }) => {
    const getBgColor = () => {
        switch (mood) {
            case 'joy': return 'bg-blue-50 border-blue-100';
            case 'proud': return 'bg-yellow-50 border-yellow-100';
            case 'warm': return 'bg-pink-50 border-pink-100';
            case 'inspire': return 'bg-purple-50 border-purple-100';
            default: return 'bg-gray-50 border-gray-100';
        }
    };

    return (
        <div className={`flex items-start gap-4 p-4 rounded-2xl border ${getBgColor()} ${className}`}>
             <MeeBotSVG mood={mood} className="w-12 h-12 shrink-0 shadow-sm" />
             <div className="bg-white p-3 rounded-xl rounded-tl-none shadow-sm border border-gray-100">
                <p className="text-gray-800 text-sm font-medium leading-relaxed">"{text}"</p>
             </div>
        </div>
    );
};


const MeeBot: React.FC<MeeBotProps> = ({ contextData, triggerCelebration, triggerSadness, customMessage, mood, lang }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [botState, setBotState] = useState<BotState>(BotState.IDLE);
    const [messages, setMessages] = useState<{ text: string; isBot: boolean }[]>([]);
    const [input, setInput] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const t = translations[lang];

    // Initialize/Update intro message
    useEffect(() => {
        if (messages.length === 0) {
            setMessages([{ text: t.botIntro, isBot: true }]);
        }
    }, [lang, t.botIntro]);

    // TTS Function
    const speak = (text: string, currentMood: string | null | undefined) => {
        if (!('speechSynthesis' in window)) return;
        
        // Cancel previous speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang === 'th' ? 'th-TH' : 'en-US';

        // Mood adjustments
        switch (currentMood) {
            case 'joy':
                utterance.pitch = 1.2;
                utterance.rate = 1.1;
                break;
            case 'proud':
                utterance.pitch = 0.9;
                utterance.rate = 0.9;
                break;
            case 'warm':
                utterance.pitch = 1.0;
                utterance.rate = 0.85;
                break;
            case 'inspire':
                utterance.pitch = 1.1;
                utterance.rate = 1.0;
                break;
            default:
                utterance.pitch = 1.0;
                utterance.rate = 1.0;
        }

        window.speechSynthesis.speak(utterance);
    };

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    useEffect(() => {
        if (triggerCelebration) {
            setBotState(BotState.CELEBRATING);
            const msg = customMessage || t.botCelebration;
            
            setMessages(prev => {
                const lastMsg = prev[prev.length - 1];
                if (lastMsg && lastMsg.text === msg) return prev;
                return [...prev, { text: msg, isBot: true }];
            });
            setIsOpen(true);
            speak(msg, mood);
            setTimeout(() => setBotState(BotState.IDLE), 6000);
        } else if (triggerSadness) {
            setBotState(BotState.SAD);
            const msg = customMessage || "Oh no!";
            setMessages(prev => [...prev, { text: msg, isBot: true }]);
            setIsOpen(true);
            speak(msg, 'sad');
            setTimeout(() => setBotState(BotState.IDLE), 5000);
        }
    }, [triggerCelebration, triggerSadness, customMessage, t.botCelebration, mood]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        setMessages(prev => [...prev, { text: userMsg, isBot: false }]);
        setInput("");
        setBotState(BotState.THINKING);

        const response = await askMeeBot(userMsg, contextData, lang);
        
        setMessages(prev => [...prev, { text: response, isBot: true }]);
        setBotState(BotState.SPEAKING);
        speak(response, null);
        setTimeout(() => setBotState(BotState.IDLE), 2000);
    };

    // Determine Logic State for wrapper (not styles)
    const effectiveMood = botState === BotState.SAD ? 'sad' : botState === BotState.THINKING ? 'thinking' : mood;
    const animClass = botState === BotState.CELEBRATING 
        ? (mood === 'joy' ? 'animate-bounce' : mood === 'inspire' ? 'animate-[pulse_2s_infinite]' : 'animate-float')
        : botState === BotState.SAD ? 'grayscale' : 'animate-float';

    // Determine Chat Header Color based on Mood
    const getHeaderColor = () => {
        if (botState === BotState.SAD) return 'bg-gray-600';
        switch (mood) {
            case 'joy': return 'bg-blue-500';
            case 'proud': return 'bg-yellow-500';
            case 'warm': return 'bg-pink-500';
            case 'inspire': return 'bg-purple-600';
            default: return 'bg-blue-600';
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            {/* Chat Window */}
            {isOpen && (
                <div className="bg-white rounded-2xl shadow-xl w-80 mb-4 overflow-hidden border border-blue-100 flex flex-col h-96 transition-all duration-300 transform origin-bottom-right animate-[fadeIn_0.3s_ease-out]">
                    <div className={`p-4 flex justify-between items-center text-white transition-colors duration-500 ${getHeaderColor()}`}>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full animate-pulse ${botState === BotState.SAD ? 'bg-red-400' : 'bg-green-400'}`}></div>
                            <span className="font-bold">MeeBot AI</span>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded">
                            <X size={18} />
                        </button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-4 bg-gray-50 custom-scrollbar">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`mb-3 flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
                                <div className={`max-w-[80%] p-3 rounded-xl text-sm shadow-sm ${
                                    msg.isBot 
                                        ? 'bg-white border border-gray-200 text-gray-800 rounded-tl-none' 
                                        : 'bg-blue-600 text-white rounded-tr-none'
                                }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-3 bg-white border-t flex gap-2">
                        <input 
                            type="text" 
                            className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-blue-500"
                            placeholder={t.botPlaceholder}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <button 
                            onClick={handleSend}
                            disabled={botState === BotState.THINKING}
                            className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 disabled:opacity-50"
                        >
                            {botState === BotState.THINKING ? <Sparkles size={18} className="animate-spin" /> : <Send size={18} />}
                        </button>
                    </div>
                </div>
            )}

            {/* Dynamic SVG Avatar (Uses Reusable Component) */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`group relative transition-transform duration-300 hover:scale-105 ${animClass}`}
            >
                <MeeBotSVG mood={effectiveMood} className="w-16 h-16" />
                
                {/* Status Dot */}
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
            </button>
        </div>
    );
};

export default MeeBot;
