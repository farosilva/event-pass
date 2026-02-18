import React from 'react';

interface Event {
    id: string;
    title: string;
    description: string;
    date: string;
    location: string;
    availableTickets: number;
}

interface EventCardProps {
    event: Event;
    onBuy: (eventId: string) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onBuy }) => {
    return (
        <div className="bg-gray-800/40 border border-gray-700/50 rounded-2xl overflow-hidden hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 group backdrop-blur-sm">
            <div className="flex flex-col h-full bg-gradient-to-b from-transparent to-gray-900/50">
                {/* Date Badge */}
                <div className="p-6 pb-0 flex justify-end">
                    <span className="bg-gray-700/80 backdrop-blur text-xs font-semibold px-3 py-1 rounded-full text-emerald-300 border border-gray-600/50 shadow-sm">
                        {new Date(event.date).toLocaleDateString()}
                    </span>
                </div>

                <div className="p-6 flex flex-col gap-4 flex-grow">
                    <div className="space-y-2">
                        <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-2">
                            {event.title}
                        </h3>
                        <p className="text-gray-400 text-sm line-clamp-3 leading-relaxed">
                            {event.description}
                        </p>
                    </div>

                    <div className="mt-auto pt-4 space-y-4">
                        <div className="flex items-center justify-between text-sm text-gray-500">
                            <div className="flex items-center gap-1.5">
                                <span>📍</span>
                                <span className="truncate max-w-[150px]" title={event.location}>{event.location}</span>
                            </div>
                            <div className="flex items-center gap-1.5 font-medium text-gray-400">
                                <span>🎟</span>
                                <span>{event.availableTickets} tickets</span>
                            </div>
                        </div>

                        <button
                            onClick={() => onBuy(event.id)}
                            disabled={event.availableTickets === 0}
                            className={`w-full py-3 rounded-xl font-medium transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-2 ${event.availableTickets === 0
                                ? 'bg-gray-700/50 text-gray-500 cursor-not-allowed border border-transparent'
                                : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 border border-emerald-400/20'
                                }`}
                        >
                            {event.availableTickets === 0 ? (
                                <span>Esgotado</span>
                            ) : (
                                <>
                                    <span>Garantir Ingresso</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                        <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                                    </svg>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
