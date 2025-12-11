import React from 'react';

interface DashboardCardProps {
    title: string;
    subtitle?: string;
    value: string | React.ReactNode;
    children?: React.ReactNode;
    className?: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, subtitle, value, children, className = '' }) => {
    return (
        <div className={`bg-white rounded-[24px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-gray-100 flex flex-col justify-between ${className}`}>
            <div>
                <div className="flex justify-between items-start mb-1">
                    <h3 className="text-gray-900 font-medium text-base">{title}</h3>
                </div>
                {typeof value === 'string' ? (
                     <div className="text-3xl font-bold text-gray-900 mt-2 mb-1">{value}</div>
                ) : (
                    value
                )}
                {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
            </div>
            {children && <div className="mt-4">{children}</div>}
        </div>
    );
};

export default DashboardCard;
