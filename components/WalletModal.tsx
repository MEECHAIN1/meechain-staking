
import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Loader2, AlertCircle, Smartphone, Usb } from 'lucide-react';
import { translations } from '../translations';

interface WalletModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConnect: (walletName: string) => void;
    lang: 'en' | 'th';
}

const WC_PROJECT_ID = 'f5b4eeb6015d66be3f5940a895cbaa49ef3439e518cd771270e6b553b48f31d2';

const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose, onConnect, lang }) => {
    const [connectingWallet, setConnectingWallet] = useState<string | null>(null);
    const [connectionStep, setConnectionStep] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const t = translations[lang];

    const wallets = [
        { id: 'metamask', name: 'MetaMask', icon: '🦊', color: 'bg-orange-50 hover:bg-orange-100 border-orange-200', text: 'text-orange-900' },
        { id: 'rainbow', name: 'Rainbow', icon: '🌈', color: 'bg-blue-50 hover:bg-blue-100 border-blue-200', text: 'text-blue-900' },
        { id: 'walletconnect', name: 'WalletConnect', icon: '📡', color: 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200', text: 'text-indigo-900' },
        { id: 'argent', name: 'Argent', icon: '📱', color: 'bg-orange-50 hover:bg-orange-100 border-orange-200', text: 'text-orange-900' },
        { id: 'coinbase', name: 'Coinbase Wallet', icon: '🔵', color: 'bg-blue-50 hover:bg-blue-100 border-blue-200', text: 'text-blue-900' },
        { id: 'trust', name: 'Trust Wallet', icon: '🛡️', color: 'bg-sky-50 hover:bg-sky-100 border-sky-200', text: 'text-sky-900' },
        { id: 'safe', name: 'Safe', icon: '🔐', color: 'bg-green-50 hover:bg-green-100 border-green-200', text: 'text-green-900' },
        { id: 'phantom', name: 'Phantom', icon: '👻', color: 'bg-purple-50 hover:bg-purple-100 border-purple-200', text: 'text-purple-900' },
        { id: 'ledger', name: 'Ledger', icon: '🔒', color: 'bg-gray-50 hover:bg-gray-100 border-gray-200', text: 'text-gray-900' },
    ];

    const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    const simulateConnection = async (walletId: string, walletName: string) => {
        setConnectingWallet(walletId);
        setError(null);
        
        // Step 1: Initialize
        setConnectionStep(t.statusInitializing);
        await wait(800);

        // Step 2: Specific Logic based on Wallet Type
        if (walletId === 'walletconnect') {
            console.log(`[MeeChain] Initializing WalletConnect with Project ID: ${WC_PROJECT_ID}`);
            setConnectionStep(t.statusConnectingWc);
            await wait(1500);
            setConnectionStep(t.statusCheckPhone);
            await wait(2000);
        } else if (walletId === 'rainbow' || walletId === 'trust' || walletId === 'argent') {
             // Mobile-first wallets
             setConnectionStep(t.statusCheckPhone);
             await wait(2000);
        } else if (walletId === 'ledger') {
             // Hardware wallet
             setConnectionStep(t.statusLedger);
             await wait(2000);
        } else if (walletId === 'safe') {
             // Multisig simulation
             setConnectionStep(t.statusRequesting); // "Requesting signature..." fits well
             await wait(2000);
        } else {
             // Browser extensions (MetaMask, Phantom, Coinbase)
             setConnectionStep(t.statusRequesting);
             await wait(1500);
        }

        // Step 3: Verify
        setConnectionStep(t.statusVerifying);
        await wait(1000);

        // Result: Simulate random failure (15% chance)
        const isSuccess = Math.random() > 0.15;
        
        if (isSuccess) {
            onConnect(walletName);
            setConnectingWallet(null);
            setConnectionStep('');
            onClose();
        } else {
            setError(`${walletName} ${t.connectionFailed}`);
            setConnectingWallet(null);
            setConnectionStep('');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
            <div className="relative bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col animate-[fadeIn_0.3s_ease-out]">
                
                {/* Header */}
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="text-lg font-bold text-gray-900">{t.selectWallet}</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 animate-pulse">
                        <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
                        <div className="flex-1">
                            <p className="text-sm text-red-700 font-medium">{error}</p>
                        </div>
                    </div>
                )}

                <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {wallets.map((wallet) => (
                        <button
                            key={wallet.id}
                            onClick={() => simulateConnection(wallet.id, wallet.name)}
                            disabled={connectingWallet !== null}
                            className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all group relative overflow-hidden ${wallet.color} ${connectingWallet && connectingWallet !== wallet.id ? 'opacity-40 grayscale' : ''}`}
                        >
                            <div className="flex items-center gap-4 relative z-10">
                                <span className="text-2xl filter drop-shadow-sm group-hover:scale-110 transition-transform">{wallet.icon}</span>
                                <span className={`font-bold ${wallet.text}`}>{wallet.name}</span>
                            </div>
                            
                            {connectingWallet === wallet.id ? (
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-gray-500 animate-pulse">{connectionStep}</span>
                                    <Loader2 size={20} className="animate-spin text-gray-600" />
                                </div>
                            ) : (
                                <div className="w-2 h-2 rounded-full bg-gray-300 group-hover:bg-green-400 transition-colors relative z-10"></div>
                            )}
                        </button>
                    ))}
                </div>

                <div className="p-4 bg-gray-50 text-center border-t border-gray-100">
                    <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
                        <ShieldCheck size={12} /> Powered by MeeChain SecureAuth
                    </p>
                </div>
            </div>
        </div>
    );
};

export default WalletModal;
