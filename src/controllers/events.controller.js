import { eventService } from '../services/events.service.js';

export const getEvents = async (req, res) => {
    try {
        const { status, category, location, dateFrom, dateTo, page, limit, sort } = req.query;
        const result = await eventService.getEvents(
            { status, category, location, dateFrom, dateTo },
            { page, limit, sort }
        );
        res.status(200).json({ status: 'success', ...result });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

export const getEventById = async (req, res) => {
    try {
        const event = await eventService.getEventById(req.params.id);
        res.status(200).json({ status: 'success', payload: event });
    } catch (error) {
        const code = error.message === 'Evento no encontrado' ? 404 : 500;
        res.status(code).json({ status: 'error', message: error.message });
    }
};

export const createEvent = async (req, res) => {
    try {
        const newEvent = await eventService.createEvent(req.body, req.user.id);
        res.status(201).json({ status: 'success', payload: newEvent });
    } catch (error) {
        res.status(400).json({ status: 'error', message: error.message });
    }
};

export const updateEvent = async (req, res) => {
    try {
        const updated = await eventService.updateEvent(req.params.id, req.body, req.user);
        res.status(200).json({ status: 'success', payload: updated });
    } catch (error) {
        let code = 500;
        if (error.message === 'Evento no encontrado') code = 404;
        if (error.message.includes('permisos')) code = 403;
        if (error.message.includes('No se puede')) code = 400;
        res.status(code).json({ status: 'error', message: error.message });
    }
};

export const updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const updated = await eventService.updateStatus(req.params.id, status, req.user);
        res.status(200).json({ status: 'success', payload: updated });
    } catch (error) {
        let code = 500;
        if (error.message === 'Evento no encontrado') code = 404;
        if (error.message.includes('permisos')) code = 403;
        if (error.message.includes('No se puede')) code = 400;
        res.status(code).json({ status: 'error', message: error.message });
    }
};