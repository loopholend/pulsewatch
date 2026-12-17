import React from 'react';

const MetricCard = ({ title, value, unit, icon: Icon, colorClass }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5 flex items-center gap-3 sm:gap-4 min-w-0 overflow-hidden">
            <div className={`p-3 sm:p-3.5 rounded-full flex-shrink-0 ${colorClass} bg-opacity-10`}>
                <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${colorClass.replace('bg-', 'text-')}`} />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-gray-500 leading-snug break-words">{title}</p>
                <div className="flex flex-wrap items-baseline gap-x-1 mt-0.5">
                    <h3 className="text-xl 2xl:text-2xl font-bold text-gray-900 leading-tight break-words">{value}</h3>
                    {unit && <span className="text-xs sm:text-sm font-medium text-gray-500">{unit}</span>}
                </div>
            </div>
        </div>
    );
};

export default MetricCard;
