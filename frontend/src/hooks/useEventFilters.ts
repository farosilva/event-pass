import { useState, useMemo } from 'react';
import { getRegionByLocation } from '../utils/regions';

export interface Event {
    id: string;
    title: string;
    description: string;
    date: string;
    location: string;
    availableTickets: number;
}

export const useEventFilters = (events: Event[]) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredAndGroupedEvents = useMemo(() => {
        const filtered = events.filter(event =>
            event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            event.location.toLowerCase().includes(searchTerm.toLowerCase())
        );

        const grouped: Record<string, Event[]> = {};

        filtered.forEach(event => {
            const region = getRegionByLocation(event.location);
            if (!grouped[region]) {
                grouped[region] = [];
            }
            grouped[region].push(event);
        });

        const regionOrder = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul', 'Outros'];
        const sortedGrouped: Record<string, Event[]> = {};

        regionOrder.forEach(region => {
            if (grouped[region] && grouped[region].length > 0) {
                sortedGrouped[region] = grouped[region];
            }
        });

        Object.keys(grouped).forEach(region => {
            if (!regionOrder.includes(region)) {
                sortedGrouped[region] = grouped[region];
            }
        });

        return sortedGrouped;
    }, [events, searchTerm]);

    return { searchTerm, setSearchTerm, filteredAndGroupedEvents };
};
