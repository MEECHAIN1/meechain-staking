import React, { useState, useEffect } from 'react';
import { X, Calculator, Calendar, ArrowRight } from 'lucide-react';
import { MULTIPLIER_TIERS } from '../types';
import { translations } from '../translations';
import MeeCoinIcon from './MeeCoinIcon';

interface StakingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onStake: (amount: number, duration: number) => void;
    currentAPY: number;
    lang: 'en' | 'th';
}

const StakingModal: React.FC<StakingModalProps> = ({ isOpen, onClose, onStake, currentAPY, lang }) => {
    const [amount, setAmount] = useState<string>('');
    const [selectedDuration, setSelectedDuration] = useState<number>(30);
    const [multiplier, setMultiplier] = useState<number>(1);
    const [estimatedRewards, setEstimatedRewards] = useState<number>(0);

    const t = translations[lang];

    useEffect(() => {
        const tier = MULTIPLIER_TIERS.find(t => selectedDuration <= t.days) || MULTIPLIER_TIERS[MULTIPLIER_TIERS.length - 1];
        let m = 1;
        if (selectedDuration >= 90) m = 2;
        else if (selectedDuration >= 31) m = 1.5;
        else m = 1;
        setMultiplier(m);
    }, [selectedDuration]);

    useEffect(() => {
        const numAmount = parseFloat(amount) || 0;
        // Formula: Amount * (APY/100) * Multiplier * (Days/365)
        const rewards = numAmount * (currentAPY / 100) * multiplier * (selectedDuration / 365);
        setEstimatedRewards(rewards);
    }, [amount, selectedDuration, currentAPY, multiplier]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
            <div className="relative bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col animate-[fadeIn_0.3s_ease-out]">
                
                {/* Header */}
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">{t.stakeTokens}</h2>
                        <p className="text-sm text-gray-500">{t.stakingDashboard}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Amount Input */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 flex justify-between">
                            <span>{t.amountToStake}</span>
                            <span className="text-blue-600 text-xs font-semibold cursor-pointer">{t.max}: 5,420 MCB</span>
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                                className="w-full text-3xl font-bold text-gray-900 bg-transparent border-b-2 border-gray-200 focus:border-blue-600 outline-none py-2 placeholder-gray-300 pr-16"
                            />
                            <div className="absolute right-0 bottom-3 flex items-center gap-1.5">
                                <MeeCoinIcon size={20} />
                                <span className="text-lg font-medium text-gray-500">MCB</span>
                            </div>
                        </div>
                    </div>

                    {/* Duration Selector */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Calendar size={16} />
                            {t.lockDuration}
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                            {[30, 90, 180].map((d) => (
                                <button
                                    key={d}
                                    onClick={() => setSelectedDuration(d)}
                                    className={`py-3 px-2 rounded-xl text-sm font-semibold transition-all border-2 ${
                                        selectedDuration === d
                                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                                            : 'border-transparent bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                                >
                                    {d} {t.days}
                                    <div className="text-[10px] font-normal opacity-80 mt-1">
                                        {d === 30 ? '1x' : d === 90 ? '1.5x' : '2x'} {t.multiplier}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Summary Card */}
                    <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-4 border border-blue-100">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-sm text-gray-600">{t.effectiveApy}</span>
                            <span className="text-lg font-bold text-blue-700">{(currentAPY * multiplier).toFixed(2)}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 flex items-center gap-1">
                                <Calculator size={14} /> {t.estRewards}
                            </span>
                            <div className="text-right">
                                <div className="text-xl font-bold text-gray-900 flex items-center gap-1 justify-end">
                                    +{estimatedRewards.toFixed(2)} <span className="text-sm font-medium text-gray-600">MCB</span>
                                </div>
                                <div className="text-xs text-gray-500">{t.approxValue}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Action */}
                <div className="p-6 bg-gray-50 border-t border-gray-100">
                    <button
                        onClick={() => onStake(parseFloat(amount), selectedDuration)}
                        disabled={!amount || parseFloat(amount) <= 0}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] transition-all rounded-xl text-white font-bold text-lg shadow-lg shadow-blue-200 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
                    >
                        {t.confirmStake} <ArrowRight size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StakingModal;