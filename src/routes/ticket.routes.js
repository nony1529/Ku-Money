import express from 'express';
import {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
} from '../controllers/ticket/ticket.controller.js';

// Middleware imports
import { authMiddleware } from '../middlewares/auth/auth.middleware.js';
import { checkTicketLimit } from '../middlewares/checkTicketLimit.middleware.js';
import { validate } from '../middlewares/validator.middleware.js';

// DTO imports
import { createTicketDto, updateTicketDto } from '../dto/ticket.dto.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Create ticket (with limit check)
router.post('/', checkTicketLimit, validate(createTicketDto), createTicket);

// Get all tickets
router.get('/', getTickets);

// Get ticket by ID
router.get('/:id', getTicketById);

// Update ticket by ID
router.put('/:id', validate(updateTicketDto), updateTicket);

// Delete ticket by ID
router.delete('/:id', deleteTicket);

export default router;
