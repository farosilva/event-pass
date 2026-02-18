export interface UserDto {
    id: string;
    name: string;
    email: string;
}

export interface EventDto {
    id: string;
    title: string;
    date: string | Date;
    location: string;
}

export interface TicketResponseDto {
    id: string;
    code: string;
    userId: string;
    eventId: string;
    user: UserDto;
    event: EventDto;
}
