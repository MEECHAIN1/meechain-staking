
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Coins, History, Settings, TrendingUp, Wallet, ArrowUpRight, Globe, Award, Star, Shield, Check, ShoppingCart, Clock, AlertTriangle, FastForward, Copy, LogOut, Grid, DollarSign, BarChart3 } from 'lucide-react';
import DashboardCard from './components/DashboardCard';
import StakingModal from './components/StakingModal';
import WalletModal from './components/WalletModal';
import MeeBot from './components/MeeBot';
import MeeCoinIcon from './components/MeeCoinIcon';
import JourneyTimeline from './components/JourneyTimeline';
import NftCollection from './components/NftCollection';
import ApyChart from './components/ApyChart';
import { MULTIPLIER_TIERS, Milestone, CurrentView } from './types';
import { translations } from './translations';

const App: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  
  const [totalStaked, setTotalStaked] = useState(1500);
  const [triggerCelebration, setTriggerCelebration] = useState(false);
  const [triggerSadness, setTriggerSadness] = useState(false);
  const [customBotMessage, setCustomBotMessage] = useState<string | null>(null);
  const [botMood, setBotMood] = useState<'joy' | 'proud' | 'warm' | 'inspire' | null>(null);
  
  // Navigation State
  const [currentView, setCurrentView] = useState<CurrentView>('dashboard');

  // Reward State
  const [pendingRewards, setPendingRewards] = useState(128.45);
  const [isClaiming, setIsClaiming] = useState(false);
  const [hasClaimed, setHasClaimed] = useState(false);

  // NFT & Journey State
  const [isMinting, setIsMinting] = useState(false);
  const [milestones, setMilestones] = useState<Milestone[]>([
      { day: 30, label: "30-day Loyal", multiplier: "1x", nftImage: "🥉", isMinted: false, description: "Badge for early supporters." },
      { day: 90, label: "90-day Devoted", multiplier: "1.5x", nftImage: "🥈", isMinted: false, description: "Badge for true believers." },
      { day: 180, label: "180-day Foundry", multiplier: "2x", nftImage: "🥇", isMinted: false, description: "Legendary founder status." },
  ]);

  // Simulated Contract State
  const [startTime, setStartTime] = useState<number | null>(Date.now() - (12 * 24 * 60 * 60 * 1000)); // Started 12 days ago simulated
  const [simulatedCurrentTime, setSimulatedCurrentTime] = useState<number>(Date.now());
  
  const daysStaked = startTime ? Math.floor((simulatedCurrentTime - startTime) / (1000 * 60 * 60 * 24)) : 0;

  // Initialize language
  const [lang, setLang] = useState<'en' | 'th'>(() => {
    const savedLang = localStorage.getItem('app_language');
    return (savedLang === 'en' || savedLang === 'th') ? savedLang : 'en';
  });
  
  const t = translations[lang];
  const tokenContract = "0x8da6eb1cd5c0c8cf84bd522ab7c11747db1128c9";
  const [copied, setCopied] = useState(false);

  // Base APY state
  const [currentAPY, setCurrentAPY] = useState(8.5);
  const [protocolRevenue, setProtocolRevenue] = useState(42309);

  // Simulated Live Data Feed (Heartbeat)
  useEffect(() => {
    const interval = setInterval(() => {
        // Fluctuate APY slightly (8.4 - 8.6) with smoother random walk
        setCurrentAPY(prev => {
            const volatility = 0.05;
            const change = (Math.random() - 0.5) * volatility;
            // Keep strictly between 8.00 and 9.00 for demo stability
            return parseFloat(Math.max(8.0, Math.min(9.0, prev + change)).toFixed(2));
        });

        // Fluctuate Revenue
        setProtocolRevenue(prev => {
            const change = Math.floor((Math.random() - 0.4) * 80);
            return prev + change;
        });

    }, 2000); // Update every 2 seconds for live feel without being chaotic

    return () => clearInterval(interval);
  }, []);

  const getRankInfo = (amount: number) => {
      if (amount >= 5000) return { id: 'gold', label: t.rankGold, icon: <Star className="text-yellow-500 fill-yellow-500" />, color: 'bg-yellow-100 text-yellow-700', progress: 100, next: null };
      if (amount >= 2000) return { id: 'silver', label: t.rankSilver, icon: <Shield className="text-slate-400 fill-slate-300" />, color: 'bg-slate-100 text-slate-700', progress: (amount / 5000) * 100, next: 5000 };
      return { id: 'bronze', label: t.rankBronze, icon: <Award className="text-orange-400 fill-orange-200" />, color: 'bg-orange-50 text-orange-700', progress: (amount / 2000) * 100, next: 2000 };
  };

  const currentRank = getRankInfo(totalStaked);

  useEffect(() => {
    document.title = lang === 'th' ? 'MeeChain (MCB) - แดชบอร์ด Staking' : 'MeeChain (MCB) - Staking Dashboard';
  }, [lang]);

  // Contextual MeeBot Logic (Near Milestone Alert)
  useEffect(() => {
      const nextMilestone = milestones.find(m => !m.isMinted);
      if (nextMilestone) {
          const daysLeft = nextMilestone.day - daysStaked;
          // Trigger only if 1-3 days left, and haven't triggered recently (simple check)
          if (daysLeft > 0 && daysLeft <= 3) {
              // Use a timeout to prevent instant triggering on load, feels more natural
              const timer = setTimeout(() => {
                  setCustomBotMessage(t.botNearMilestone.replace('{days}', daysLeft.toString()));
                  setBotMood('inspire');
                  setTriggerCelebration(true);
                  setTimeout(() => {
                      setTriggerCelebration(false);
                      setCustomBotMessage(null);
                      setBotMood(null);
                  }, 5000);
              }, 3000);
              return () => clearTimeout(timer);
          }
      }
  }, [daysStaked, milestones, t.botNearMilestone]);


  // Logic: Stake adds to amount but does NOT reset time (unless starting from 0)
  const handleStake = (amount: number, duration: number) => {
    setTimeout(() => {
      setTotalStaked(prev => {
          const newTotal = prev + amount;
          // If was 0, start timer. Else keep timer.
          if (prev === 0) setStartTime(simulatedCurrentTime);
          return newTotal;
      });
      setIsModalOpen(false);
      setCustomBotMessage(t.botCelebration);
      setBotMood('joy');
      setTriggerCelebration(true);
      setTimeout(() => {
          setTriggerCelebration(false);
          setCustomBotMessage(null);
          setBotMood(null);
      }, 5000); 
    }, 500);
  };

  // Logic: Withdraw resets time to NOW (Contract Logic: s.startTime = block.timestamp)
  const handleWithdraw = () => {
     if (totalStaked <= 0) return;
     const withdrawAmount = 100; // Simulated
     
     if (confirm(t.resetWarning)) {
        setTotalStaked(prev => Math.max(0, prev - withdrawAmount));
        setStartTime(simulatedCurrentTime); // RESET!
        
        setCustomBotMessage(t.botResetMsg);
        setTriggerSadness(true);
        setTimeout(() => {
            setTriggerSadness(false);
            setCustomBotMessage(null);
        }, 5000);
     }
  };

  const handleClaim = () => {
      setIsClaiming(true);
      setTimeout(() => {
          setIsClaiming(false);
          setHasClaimed(true);
          setPendingRewards(0);
          setCustomBotMessage(t.botThanks);
          setBotMood('warm');
          setTriggerCelebration(true);
          setTimeout(() => {
              setTriggerCelebration(false);
              setCustomBotMessage(null);
              setBotMood(null);
              setTimeout(() => setHasClaimed(false), 5000);
          }, 5000);
      }, 1500);
  };

  const handleMintNFT = (index: number) => {
    setIsMinting(true);
    setTimeout(() => {
      const newMilestones = [...milestones];
      newMilestones[index].isMinted = true;
      setMilestones(newMilestones);
      setIsMinting(false);

      // New Quote Generation Logic (Mood Aware)
      const days = newMilestones[index].day;
      const quoteList = (t.milestoneQuotes as any)?.[days] || [{ text: t.botNftMinted.replace('{name}', newMilestones[index].label), mood: 'joy' }];
      const randomQuoteObj = quoteList[Math.floor(Math.random() * quoteList.length)];
      
      setCustomBotMessage(randomQuoteObj.text);
      setBotMood(randomQuoteObj.mood);
      setTriggerCelebration(true);
      
      setTimeout(() => {
          setTriggerCelebration(false);
          setCustomBotMessage(null);
          setBotMood(null);
      }, 6000);
    }, 2000);
  };

  const simulateTimeTravel = () => {
      setSimulatedCurrentTime(prev => prev + (30 * 24 * 60 * 60 * 1000)); // Add 30 days
  };

  const copyToClipboard = () => {
      navigator.clipboard.writeText(tokenContract);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  const handleWalletConnect = (walletName: string) => {
      setIsConnected(true);
      setWalletAddress("0x71C...9A21");
  };

  const handleDisconnect = () => {
      setIsConnected(false);
      setWalletAddress(null);
  };

  const contextData = {
    totalStaked,
    currentAPY,
    multipliers: MULTIPLIER_TIERS,
    platform: "MeeChain",
    token: "MCB",
    language: lang,
    userRank: currentRank.label,
    daysStaked,
    isConnected,
    walletAddress
  };

  const toggleLanguage = () => {
    setLang(prev => {
      const newLang = prev === 'en' ? 'th' : 'en';
      localStorage.setItem('app_language', newLang);
      return newLang;
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-slate-800">
      
      {/* Sidebar - Desktop only */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-100 fixed h-full z-10 transition-all duration-300">
        <div className="p-8 flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
            <MeeCoinIcon size={32} />
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">MeeChain</h1>
        </div>
        
        {/* User Rank Card */}
        <div className="px-6 mb-6">
            <div className={`p-4 rounded-2xl border border-opacity-50 ${currentRank.color} border-current relative overflow-hidden`}>
                <div className="flex items-center gap-3 mb-2 relative z-10">
                    <div className="p-1.5 bg-white rounded-full shadow-sm">
                        {currentRank.icon}
                    </div>
                    <div>
                        <div className="text-[10px] opacity-70 font-bold tracking-wider uppercase">{t.currentRank}</div>
                        <div className="text-sm font-bold">{currentRank.label}</div>
                    </div>
                </div>
                {currentRank.next && (
                    <div className="relative z-10 mt-2">
                        <div className="flex justify-between text-[10px] mb-1 font-medium opacity-80">
                            <span>{totalStaked} XP</span>
                            <span>{currentRank.next} XP</span>
                        </div>
                        <div className="h-1.5 bg-white/50 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-current rounded-full transition-all duration-1000 ease-out" 
                                style={{ width: `${currentRank.progress}%` }}
                            ></div>
                        </div>
                    </div>
                )}
            </div>
        </div>

        <nav className="flex-1 px-4 space-y-2">
            <button 
                onClick={() => setCurrentView('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${currentView === 'dashboard' ? 'bg-blue-50 text-blue-600 shadow-sm shadow-blue-100' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                <LayoutDashboard size={20} /> {t.dashboard}
            </button>
            <button 
                onClick={() => setCurrentView('collection')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${currentView === 'collection' ? 'bg-blue-50 text-blue-600 shadow-sm shadow-blue-100' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                <Grid size={20} /> {t.myCollection}
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 rounded-xl font-medium transition-colors">
                <Coins size={20} /> {t.earn}
            </button>
        </nav>
        
        <div className="px-4 mb-2">
             <button 
                onClick={toggleLanguage}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
             >
                <Globe size={20} />
                {t.switchTo}
             </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 relative">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white/80 backdrop-blur-md p-4 flex justify-between items-center border-b border-gray-100 sticky top-0 z-30">
            <div className="flex items-center gap-2" onClick={() => setCurrentView('dashboard')}>
                <MeeCoinIcon size={32} />
                <h1 className="text-xl font-bold text-gray-900">MeeChain</h1>
            </div>
            <div className="flex items-center gap-2">
                <button onClick={() => setCurrentView('collection')} className="p-2 text-gray-600 hover:bg-gray-100 rounded-full">
                    <Grid size={20} />
                </button>
                <button onClick={toggleLanguage} className="p-2 text-gray-600 hover:bg-gray-100 rounded-full">
                    <Globe size={20} />
                </button>
            </div>
        </div>

        <div className="max-w-5xl mx-auto p-4 md:p-8 lg:p-12 pb-32">
            
            {/* Header Section */}
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">{t.stakingDashboard}</h2>
                    <div className="flex items-center gap-2">
                         <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded">{t.myJourney}</span>
                         <p className="text-gray-500 text-sm">{t.stakingSubtitle}</p>
                    </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                     <div className="flex items-center gap-2">
                         <a href="#" className="px-5 py-2.5 bg-green-500 hover:bg-green-600 active:scale-95 text-white rounded-full text-sm font-bold shadow-md shadow-green-200 transition-all flex items-center gap-2">
                            <ShoppingCart size={16} /> {t.buyMcb}
                         </a>
                         
                         {isConnected ? (
                             <div className="flex items-center gap-2">
                                <div className="px-5 py-2.5 bg-white border border-gray-200 rounded-full text-sm font-semibold text-gray-700 flex items-center gap-2 shadow-sm">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                    {walletAddress}
                                </div>
                                <button onClick={handleDisconnect} className="p-2.5 bg-red-50 text-red-500 rounded-full hover:bg-red-100 transition-colors" title={t.disconnect}>
                                    <LogOut size={16} />
                                </button>
                             </div>
                         ) : (
                             <button 
                                onClick={() => setIsWalletModalOpen(true)}
                                className="px-5 py-2.5 bg-white border border-gray-200 rounded-full text-sm font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2 shadow-sm"
                             >
                                <Wallet size={16} className="text-gray-500" /> {t.connectWallet}
                             </button>
                         )}
                     </div>
                     <div className="flex items-center gap-2 text-[10px] text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                        <span>{t.contractAddress}: {tokenContract.slice(0, 6)}...{tokenContract.slice(-4)}</span>
                        <button onClick={copyToClipboard} className="hover:text-blue-600 transition-colors">
                            {copied ? <Check size={10} /> : <Copy size={10} />}
                        </button>
                     </div>
                </div>
            </div>

            {/* View Switching Logic */}
            {currentView === 'collection' ? (
                <NftCollection milestones={milestones} lang={lang} />
            ) : (
                <>
                {/* Dashboard Content */}
                {/* Simulation Controls (Hidden-ish) */}
                <div className="fixed bottom-24 right-6 z-40">
                    <button 
                        onClick={simulateTimeTravel}
                        className="bg-gray-800 text-white p-3 rounded-full shadow-xl hover:bg-gray-700 tooltip-trigger group flex items-center gap-2"
                    >
                        <FastForward size={20} />
                        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-xs font-bold whitespace-nowrap">
                            {t.fastForward}
                        </span>
                    </button>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                    
                    {/* Card 1: Staked Amount */}
                    <DashboardCard title={t.staked} value={
                        <div className="flex items-center gap-2 mt-2 mb-1">
                            <span className="text-3xl font-bold text-gray-900">{totalStaked.toLocaleString()}</span>
                            <span className="text-sm font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">MCB</span>
                        </div>
                    }>
                        <div className="flex gap-2 mt-4">
                            <button onClick={handleWithdraw} className="flex-1 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-100">
                                {t.withdraw} (Reset)
                            </button>
                        </div>
                    </DashboardCard>
                    
                    {/* Card 2: Dynamic APY Chart (Replaces Static APY Card) */}
                    <DashboardCard title={t.dynamicApy} value={""} className="overflow-visible">
                        <div className="mt-[-10px]">
                            <ApyChart currentApy={currentAPY} />
                            
                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 text-xs">
                                 <div className="flex items-center gap-1.5 text-gray-500">
                                     <DollarSign size={14} className="text-green-600" />
                                     <span>{t.protocolRevenue}</span>
                                 </div>
                                 <span className="font-bold text-gray-900">${protocolRevenue.toLocaleString()}</span>
                            </div>
                             <div className="flex items-center justify-between mt-1 text-xs">
                                 <div className="flex items-center gap-1.5 text-gray-500">
                                     <BarChart3 size={14} className="text-blue-600" />
                                     <span>{t.tvlImpact}</span>
                                 </div>
                                 <span className="font-bold text-gray-900">-0.2%</span>
                            </div>
                        </div>
                    </DashboardCard>

                    {/* Card 3: Journey Stats */}
                    <DashboardCard title={t.continuousStaking} value={
                        <div className="flex items-center gap-2 mt-2 mb-1">
                            <span className="text-3xl font-bold text-blue-600">{daysStaked}</span>
                            <span className="text-sm font-medium text-gray-500">{t.days}</span>
                        </div>
                    }>
                        <div className="mt-4 flex items-center gap-2 text-xs text-gray-500 bg-gray-50 p-2 rounded-lg border border-gray-100">
                             <Clock size={14} className="text-blue-500" />
                             <span>{t.nextMilestone}: <span className="font-bold text-gray-800">{Math.max(0, 30 - daysStaked)} {t.daysLeft}</span></span>
                        </div>
                    </DashboardCard>
                    
                    {/* Card 4: Available Rewards */}
                    <DashboardCard title={t.availableRewards} value={
                        <div className="flex items-center gap-2 mt-2 mb-1">
                            <span className="text-3xl font-bold text-gray-900">{hasClaimed ? '0.00' : pendingRewards.toFixed(2)}</span>
                            <MeeCoinIcon size={24} />
                        </div>
                    }>
                         <div className="mt-4">
                            {hasClaimed ? (
                                <div className="w-full py-2.5 bg-green-50 text-green-700 rounded-xl font-bold text-sm flex items-center justify-center gap-2 animate-[fadeIn_0.3s_ease-out]">
                                    <Check size={18} /> {t.claimSuccess}
                                </div>
                            ) : (
                                <button 
                                    onClick={handleClaim}
                                    disabled={isClaiming || pendingRewards === 0}
                                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isClaiming ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span> : <Coins size={16} />}
                                    {t.claimRewards}
                                </button>
                            )}
                         </div>
                    </DashboardCard>
                    
                    {/* Card 5: Effective APY (Small) */}
                    <DashboardCard title={t.effectiveApy} value={`${(currentAPY * (daysStaked >= 90 ? 2 : daysStaked >= 30 ? 1.5 : 1)).toFixed(2)}%`}>
                         <div className="mt-2 text-sm text-gray-500">
                            {t.multiplier}: <span className="font-bold text-blue-600">{daysStaked >= 90 ? '2x' : daysStaked >= 30 ? '1.5x' : '1x'}</span>
                         </div>
                    </DashboardCard>

                    {/* NEW: Journey Timeline (Full Width) */}
                    <div className="lg:col-span-3 bg-white rounded-[24px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-gray-900 font-bold text-lg flex items-center gap-2">
                                <TrendingUp size={20} className="text-blue-600" />
                                {t.myJourney}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded-md border border-orange-100">
                                <AlertTriangle size={12} />
                                {t.resetWarning}
                            </div>
                        </div>
                        
                        <p className="text-sm text-gray-500 mb-6">{t.nftUnlockMsg}</p>

                        <JourneyTimeline 
                            currentDays={daysStaked} 
                            milestones={milestones} 
                            onMint={handleMintNFT} 
                            lang={lang}
                            isMinting={isMinting}
                        />
                    </div>

                </div>

                {/* Bottom Action Area */}
                <div className="mt-8 sticky bottom-6 z-20">
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.99] text-white font-bold py-4 px-6 rounded-2xl shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3 text-lg border-2 border-white/10"
                    >
                        {t.stakeTokens} <ArrowUpRight size={22} />
                    </button>
                </div>
                </>
            )}

        </div>

        {/* Interactive Elements */}
        <StakingModal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
            onStake={handleStake}
            currentAPY={currentAPY}
            lang={lang}
        />

        <WalletModal 
            isOpen={isWalletModalOpen} 
            onClose={() => setIsWalletModalOpen(false)}
            onConnect={handleWalletConnect}
            lang={lang}
        />

        <MeeBot 
            contextData={contextData} 
            triggerCelebration={triggerCelebration}
            triggerSadness={triggerSadness}
            customMessage={customBotMessage}
            mood={botMood}
            lang={lang}
        />
      </main>
    </div>
  );
};

export default App;
