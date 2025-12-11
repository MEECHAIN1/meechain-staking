export interface StakingPool {
    totalStaked: number;
    baseApy: number;
    tvl: number;
}

export interface UserStake {
    amount: number;
    durationDays: number;
    multiplier: number;
    startDate: Date;
}

export enum BotState {
    IDLE = 'IDLE',
    THINKING = 'THINKING',
    SPEAKING = 'SPEAKING',
    CELEBRATING = 'CELEBRATING',
    SAD = 'SAD'
}

export interface MultiplierTier {
    days: number;
    multiplier: number;
    label: string;
}

export const MULTIPLIER_TIERS: MultiplierTier[] = [
    { days: 30, multiplier: 1, label: "1-30 days" },
    { days: 90, multiplier: 1.5, label: "31-90 days" },
    { days: 180, multiplier: 2, label: "90+ days" },
];

export interface Milestone {
    day: number;
    label: string;
    multiplier: string;
    nftImage: string; // Emoji placeholder or url
    isMinted: boolean;
    description?: string;
}

export type CurrentView = 'dashboard' | 'collection';

export interface WalletOption {
    id: string;
    name: string;
    icon: string; // url or emoji
    color: string;
}