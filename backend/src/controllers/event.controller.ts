import { Request, Response } from 'express';
import { EventService } from '../services/event.service';

export class EventController {
    constructor(private eventService: EventService) { }

    create = async (req: Request, res: Response) => {
        const event = await this.eventService.create(req.body);
        return res.status(201).json(event);
    }

    list = async (req: Request, res: Response) => {
        const events = await this.eventService.list();
        return res.json(events);
    }

    getById = async (req: Request, res: Response) => {
        const { id } = req.params;
        const event = await this.eventService.getById(id);
        return res.json(event);
    }
}
