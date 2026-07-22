import { EventModel } from '../models/Event.js';

class EventService {
    async getEvents(queryFilters, options) {
        const { status, category, location, dateFrom, dateTo } = queryFilters;
        let query = {};

        if (status) query.status = status;
        if (category) query.category = category;
        if (location) query.location = location;

        if (dateFrom || dateTo) {
            query.date = {};
            if (dateFrom) query.date.$gte = new Date(dateFrom);
            if (dateTo) query.date.$lte = new Date(dateTo);
        }

        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 10;
        const sort = options.sort ? { [options.sort]: 1 } : { date: 1 };

        const skip = (page - 1) * limit;
        const data = await EventModel.find(query).sort(sort).skip(skip).limit(limit).lean();
        const total = await EventModel.countDocuments(query);
        const totalPages = Math.ceil(total / limit);

        return { data, page, limit, total, totalPages };
    }

    async getEventById(id) {
        const event = await EventModel.findById(id).populate('organizer', 'first_name last_name email');
        if (!event) throw new Error('Evento no encontrado');
        return event;
    }

    async createEvent(eventData, userId) {
        // Regla de negocio: No permitir fecha pasada
        const eventDate = new Date(eventData.date);
        if (eventDate < new Date()) {
            throw new Error('No se puede crear un evento con una fecha pasada');
        }

        // Regla de negocio: capacity > 0 y price >= 0
        if (eventData.capacity <= 0) throw new Error('La capacidad debe ser mayor a 0');
        if (eventData.price < 0) throw new Error('El precio no puede ser negativo');

        const newEvent = await EventModel.create({...eventData,
            organizer: userId
        });
        return newEvent;
    }

    async updateEvent(id, updateData, user) {
        const event = await EventModel.findById(id);
        if (!event) throw new Error('Evento no encontrado');

        // Regla: Eventos cancelados no pueden modificarse
        if (event.status === 'cancelled') {
            throw new Error('No se puede modificar un evento cancelado');
        }

        // Validacion de propiedad: Organizer solo lo suyo, Admin todo
        if (user.role === 'organizer' && event.organizer.toString() !== user.id) {
            throw new Error('No tenes permisos para realizar esta accion (evento ajeno)');
        }

        Object.assign(event, updateData);
        await event.save();
        return event;
    }

    async updateStatus(id, newStatus, user) {
        const event = await EventModel.findById(id);
        if (!event) throw new Error('Evento no encontrado');

        if (user.role === 'organizer' && event.organizer.toString() !== user.id) {
            throw new Error('No tenes permisos para cambiar el estado de este evento');
        }

        // Regla: No publicar eventos ya finalizados o cancelados
        if (newStatus === 'published' && ['finished', 'cancelled'].includes(event.status)) {
            throw new Error('No se puede publicar un evento que ya fue finalizado o cancelado');
        }

        // Cancelar (cambia estado, no se elimina fisicamente)
        event.status = newStatus;
        await event.save();
        return event;
    }
}

export const eventService = new EventService();