import { useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { useEventFilters, Event } from '../hooks/useEventFilters';
import { AxiosError } from 'axios';

export const EventList = () => {
    const [events, setEvents] = useState<Event[]>([]);
    const { user } = useAuth();
    const navigate = useNavigate();

    const loadEvents = useCallback(async () => {
        try {
            const { data } = await api.get('/events');
            setEvents(data);
        } catch {
            toast.error('Falha ao carregar eventos');
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line
        loadEvents();
    }, [loadEvents]);

    const { searchTerm, setSearchTerm, filteredAndGroupedEvents } = useEventFilters(events);

    const handleBuy = async (eventId: string) => {
        if (!user) {
            navigate('/login');
            return;
        }

        try {
            await api.post('/tickets', { eventId });
            toast.success('Ingresso comprado com sucesso!');
            loadEvents(); // Refresh capacity
        } catch (err) {
            const error = err as AxiosError<{ message: string }>;
            toast.error(error.response?.data?.message || 'Falha na compra');
        }
    };

    return (
        <div className="space-y-8 min-h-screen">
            {/* Header & Creative Search */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-indigo-500 animate-pulse">
                    Próximos Eventos
                </h1>

                <div className="relative group w-full md:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400 group-focus-within:text-emerald-400 transition-colors">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                        </svg>
                    </div>
                    <input
                        type="text"
                        placeholder="Buscar eventos, cidades..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-700 rounded-full leading-5 bg-gray-800/50 text-gray-100 placeholder-gray-400 focus:outline-none focus:bg-gray-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 sm:text-sm transition-all duration-300 shadow-lg backdrop-blur-sm group-hover:bg-gray-800/80"
                    />
                </div>
            </div>

            {/* Event List Grouped by Region */}
            {Object.keys(filteredAndGroupedEvents).length === 0 ? (
                <div className="text-center text-gray-500 py-20 bg-gray-800/30 rounded-3xl border border-gray-700/30 backdrop-blur-sm">
                    <p className="text-xl">Nenhum evento encontrado para sua busca. 🕵️‍♂️</p>
                    <p className="text-sm mt-2">Tente buscar por outro termo ou região.</p>
                </div>
            ) : (
                <div className="space-y-12">
                    {Object.entries(filteredAndGroupedEvents).map(([region, regionEvents]) => (
                        <div key={region} className="space-y-4">
                            <div className="flex items-center gap-4">
                                <h2 className="text-2xl font-bold text-gray-200 tracking-wide uppercase border-l-4 border-emerald-500 pl-4">
                                    {region}
                                </h2>
                                <div className="h-px bg-gray-700 flex-grow opacity-50"></div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {regionEvents.map((event) => (
                                    <EventCard key={event.id} event={event} onBuy={handleBuy} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
