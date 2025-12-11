
import React, { useState, useRef } from 'react';
import { Milestone } from '../types';
import { translations, getRandomMeeBotQuote } from '../translations';
import { Share2, ExternalLink, Download, Lock, X, Twitter, Facebook, Copy, Check } from 'lucide-react';
import MeeCoinIcon from './MeeCoinIcon';
import { MeeBotSVG } from './MeeBot';
// @ts-ignore
import html2canvas from 'html2canvas';

interface NftCollectionProps {
    milestones: Milestone[];
    lang: 'en' | 'th';
}

const NftCollection: React.FC<NftCollectionProps> = ({ milestones, lang }) => {
    const t = translations[lang];
    const earnedNfts = milestones.filter(m => m.isMinted);
    const highestNft = earnedNfts.length > 0 ? earnedNfts[earnedNfts.length - 1] : null;

    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    
    // NFT Contract Address State
    const nftContract = "0x2b591e99afE9f32946272557BC0F61d513308cf2";
    const [copied, setCopied] = useState(false);
    
    // State for the generated quote/mood so it doesn't change during render
    const [shareQuote, setShareQuote] = useState<{ text: string, mood: string } | null>(null);
    
    // Ref for the element to capture
    const shareRef = useRef<HTMLDivElement>(null);

    const handleCopy = () => {
        navigator.clipboard.writeText(nftContract);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleShareClick = () => {
        // Generate a random quote based on the highest milestone achieved (or default to 30)
        const day = highestNft ? highestNft.day : 30;
        setShareQuote(getRandomMeeBotQuote(day, lang));
        
        setIsShareModalOpen(true);
    };

    const handleDownload = async () => {
        if (shareRef.current) {
            setIsGenerating(true);
            try {
                // Wait a tick to ensure fonts/images are rendered
                await new Promise(resolve => setTimeout(resolve, 500));
                
                const canvas = await html2canvas(shareRef.current, {
                    scale: 2, // Higher resolution
                    backgroundColor: null, 
                    useCORS: true
                });
                
                const image = canvas.toDataURL("image/png");
                const link = document.createElement('a');
                link.href = image;
                link.download = `meechain-journey-${Date.now()}.png`;
                link.click();
            } catch (err) {
                console.error("Failed to generate image", err);
                alert("Failed to generate image. Please try again.");
            } finally {
                setIsGenerating(false);
            }
        }
    };

    const handleSocialShare = (platform: 'twitter' | 'facebook') => {
        const text = t.shareMsg;
        const url = "https://meechain.com"; // Placeholder URL
        
        if (platform === 'twitter') {
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
        } else {
            window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`, '_blank');
        }
    };

    return (
        <div className="animate-[fadeIn_0.5s_ease-out] pb-24">
             {/* Header */}
             <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">{t.myCollection}</h2>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span className="font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md">{earnedNfts.length} / {milestones.length} Unlocked</span>
                        <span>•</span>
                        <span>{t.collectionSubtitle}</span>
                    </div>
                </div>
                
                {/* NFT Contract Address Pill */}
                <div className="flex items-center gap-2 text-[10px] text-gray-400 bg-gray-100 px-3 py-1 rounded-full self-start md:self-auto">
                    <span>{t.nftContractAddress}: {nftContract.slice(0, 6)}...{nftContract.slice(-4)}</span>
                    <button onClick={handleCopy} className="hover:text-blue-600 transition-colors">
                        {copied ? <Check size={10} className="text-green-500" /> : <Copy size={10} />}
                    </button>
                </div>
            </div>

            {/* BadgeCard (Hero Section) */}
            {highestNft && (
                <div className="mb-10 p-1 rounded-3xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 shadow-xl">
                    <div className="bg-white rounded-[22px] p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                        {/* Background Decoration */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 pointer-events-none"></div>

                        {/* MeeBot & Badge */}
                        <div className="relative flex-shrink-0">
                            <div className="w-32 h-32 md:w-40 md:h-40 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-full flex items-center justify-center border-4 border-white shadow-lg animate-[pulse_3s_infinite]">
                                <span className="text-6xl md:text-7xl filter drop-shadow-md">{highestNft.nftImage}</span>
                            </div>
                            <div className="absolute -bottom-2 -right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full border-2 border-white shadow-sm">
                                {t.latestBadge}
                            </div>
                        </div>

                        {/* Text Content */}
                        <div className="text-center md:text-left z-10 flex-1">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">{t.coCreator}</h3>
                            <p className="text-gray-600 mb-6 leading-relaxed">
                                {t.meebotQuote}
                            </p>
                            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                                <div className="px-3 py-1 bg-gray-100 rounded-lg text-xs font-semibold text-gray-600">
                                    {highestNft.label}
                                </div>
                                <div className="px-3 py-1 bg-blue-50 rounded-lg text-xs font-semibold text-blue-600">
                                    {highestNft.multiplier} Multiplier
                                </div>
                                <div className="px-3 py-1 bg-purple-50 rounded-lg text-xs font-semibold text-purple-600">
                                    MeeChain
                                </div>
                            </div>
                        </div>

                         {/* Share Button (Hero) */}
                         <button 
                            onClick={handleShareClick}
                            className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg transition-transform active:scale-95 flex items-center gap-2"
                        >
                            <Share2 size={18} /> {t.shareJourney}
                        </button>
                    </div>
                </div>
            )}

            {/* NFT Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {milestones.map((m, idx) => (
                    <div 
                        key={idx} 
                        className={`
                            relative rounded-3xl p-5 border transition-all duration-300 flex flex-col
                            ${m.isMinted 
                                ? 'bg-white border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)]' 
                                : 'bg-gray-50 border-gray-200 border-dashed opacity-60'}
                        `}
                    >
                        {/* Image Area */}
                        <div className="aspect-square rounded-2xl bg-gradient-to-br from-gray-50 to-white border border-gray-100 mb-5 flex items-center justify-center relative overflow-hidden group">
                            {m.isMinted ? (
                                <>
                                    <span className="text-7xl filter drop-shadow-lg transform group-hover:scale-110 transition-transform duration-500">{m.nftImage}</span>
                                    <div className="absolute top-3 right-3">
                                        <MeeCoinIcon size={24} />
                                    </div>
                                </>
                            ) : (
                                <Lock size={40} className="text-gray-300" />
                            )}
                        </div>

                        {/* Details */}
                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-1">
                                <h4 className={`font-bold text-lg ${m.isMinted ? 'text-gray-900' : 'text-gray-400'}`}>{m.label}</h4>
                            </div>
                            <p className="text-xs text-gray-500 mb-4 line-clamp-2">{m.description}</p>
                            
                            {/* Metadata Pills */}
                            <div className="flex gap-2 mb-4">
                                <span className="px-2 py-0.5 rounded bg-gray-100 text-xs font-medium text-gray-600">{m.day} {t.days}</span>
                                <span className="px-2 py-0.5 rounded bg-blue-50 text-xs font-medium text-blue-600">{m.multiplier}</span>
                            </div>
                        </div>

                        {/* Actions */}
                        {m.isMinted && (
                            <div className="pt-4 border-t border-gray-100 flex gap-2">
                                <a 
                                    href="#" 
                                    className="flex-1 py-2 text-center text-xs font-bold text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center justify-center gap-1"
                                    onClick={(e) => e.preventDefault()}
                                >
                                    <ExternalLink size={14} /> {t.viewOnExplorer}
                                </a>
                                <button 
                                    onClick={handleShareClick}
                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                    <Share2 size={16} />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {earnedNfts.length === 0 && (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                    <div className="inline-block p-4 bg-gray-50 rounded-full mb-4 animate-bounce">
                        <Lock size={32} className="text-gray-400" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Start Your Journey</h3>
                    <p className="text-gray-500 font-medium">{t.noNfts}</p>
                </div>
            )}

            {/* Share Modal & Canvas */}
            {isShareModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsShareModalOpen(false)}></div>
                    <div className="relative bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-[fadeIn_0.3s_ease-out] flex flex-col max-h-[90vh]">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center shrink-0">
                            <h3 className="font-bold text-lg text-gray-900">{t.sharePreview}</h3>
                            <button onClick={() => setIsShareModalOpen(false)} className="p-1 hover:bg-gray-100 rounded-full">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="p-6 bg-gray-50 flex justify-center overflow-auto">
                            {/* The Capture Area - This is what html2canvas will render */}
                            <div 
                                ref={shareRef}
                                className="w-full max-w-sm bg-gradient-to-br from-[#111827] to-[#1E293B] rounded-[24px] p-6 text-white shadow-2xl relative overflow-hidden flex flex-col"
                            >
                                {/* Decorative Blobs */}
                                <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500 rounded-full blur-[80px] opacity-20 -translate-y-1/2 translate-x-1/2"></div>
                                <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500 rounded-full blur-[80px] opacity-20 translate-y-1/2 -translate-x-1/2"></div>
                                
                                {/* Header */}
                                <div className="flex items-center gap-2 mb-6 relative z-10">
                                    <MeeCoinIcon size={28} />
                                    <span className="font-bold text-lg tracking-wide">MeeChain Journey</span>
                                </div>

                                {/* Dynamic Quote Section */}
                                <div className="mb-6 relative z-10">
                                    <div className="flex items-start gap-4">
                                        <div className="shrink-0 bg-white/10 p-2 rounded-full backdrop-blur-sm">
                                            <MeeBotSVG mood={shareQuote?.mood} className="w-12 h-12" />
                                        </div>
                                        <div className="bg-white/10 p-3 rounded-2xl rounded-tl-none backdrop-blur-sm border border-white/5">
                                            <p className="text-sm font-medium leading-relaxed">
                                                "{shareQuote?.text || t.meebotQuote}"
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Stats/Badges Row */}
                                <div className="flex justify-between items-end mb-6 relative z-10 px-2">
                                    <div>
                                        <div className="text-[10px] text-slate-400 uppercase tracking-widest mb-1">Rank Reached</div>
                                        <div className="text-xl font-bold text-blue-400">{highestNft?.label || "Explorer"}</div>
                                    </div>
                                    <div className="text-5xl filter drop-shadow-xl animate-float">{highestNft?.nftImage || "🌱"}</div>
                                </div>

                                {/* Timeline Visual */}
                                <div className="relative z-10">
                                    <div className="flex justify-between text-[10px] text-slate-400 mb-2 px-1">
                                        <span>Start</span>
                                        <span>Current</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"
                                            style={{ width: `${Math.min(((highestNft?.day || 0) / 180) * 100, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="mt-6 pt-4 border-t border-slate-700/50 text-[10px] text-slate-500 flex justify-between relative z-10">
                                    <span>meechain.com</span>
                                    <span>@MeeChainBot</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 shrink-0">
                            <button 
                                onClick={handleDownload}
                                disabled={isGenerating}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 mb-3 disabled:opacity-70"
                            >
                                {isGenerating ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        {t.generating}
                                    </>
                                ) : (
                                    <>
                                        <Download size={18} /> {t.downloadImage}
                                    </>
                                )}
                            </button>
                            <div className="grid grid-cols-2 gap-3">
                                <button 
                                    onClick={() => handleSocialShare('twitter')}
                                    className="py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                                >
                                    <Twitter size={16} className="text-blue-400" /> Twitter
                                </button>
                                <button 
                                    onClick={() => handleSocialShare('facebook')}
                                    className="py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                                >
                                    <Facebook size={16} className="text-blue-600" /> Facebook
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NftCollection;
