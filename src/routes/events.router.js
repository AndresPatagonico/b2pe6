import { Router } from 'express';
import { authToken } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';
import { 
    getEvents, 
    getEventById, 
    createEvent, 
    updateEvent, 
    updateStatus 
} from '../controllers/events.controller.js';

const router = Router();

// Rutas Publicas
router.get('/', getEvents);
router.get('/:id', getEventById);

// Rutas Protegidas (Requieren autenticacion y roles especificos)
router.post('/', authToken, authorize(['organizer', 'admin']), createEvent);
router.put('/:id', authToken, authorize(['organizer', 'admin']), updateEvent);
router.patch('/:id/status', authToken, authorize(['organizer', 'admin']), updateStatus);

export const eventsRouter = router;