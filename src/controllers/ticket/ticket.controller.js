import * as ticketDatasource from '../../datasource/ticket.datasource.js';
import * as transactionDatasource from '../../datasource/transaction.datasource.js';

/**
 * Create new ticket
 */
export const createTicket = async (req, res) => {
  const { title, icon, type } = req.body;

  try {
    const ticketData = {
      createdBy: {
        _id: req.user.id,
        email: req.user.email,
      },
      title,
      icon,
      type,
    };

    const ticket = await ticketDatasource.createTicket(ticketData);

    res.status(201).json({
      message: 'Ticket created successfully',
      data: ticket,
      subscription: req.subscription,
    });
  } catch (error) {
    console.error('Create Ticket Error:', error);
    res.status(500).json({
      message: error.message,
      code: 'INTERNAL_ERROR',
    });
  }
};

/**
 * Get all tickets for current user
 */
export const getTickets = async (req, res) => {
  try {
    const { type } = req.query;

    const tickets = await ticketDatasource.findTicketsByUserId(
      req.user.id,
      { type }
    );

    const ticketIds = tickets.map(t => t._id);

    const amountsByTicket = await transactionDatasource.getTotalAmountsByCategoryIds(
      req.user.id,
      ticketIds
    );

    const ticketsWithAmount = tickets.map(ticket => {
      const ticketId = ticket._id.toString();
      const amount = amountsByTicket[ticketId] || 0;

      return {
        ...ticket.toObject(),
        amount: amount,
      };
    });

    res.status(200).json({
      data: ticketsWithAmount,
      total: ticketsWithAmount.length,
    });
  } catch (error) {
    console.error('Get Tickets Error:', error);
    res.status(500).json({
      message: error.message,
      code: 'INTERNAL_ERROR',
    });
  }
};

/**
 * Get ticket by ID
 */
export const getTicketById = async (req, res) => {
  const { id } = req.params;

  try {
    const ticket = await ticketDatasource.findTicketByIdAndUserId(
      id,
      req.user.id
    );

    if (!ticket) {
      return res.status(404).json({
        message: 'Ticket not found',
        code: 'TICKET_NOT_FOUND',
      });
    }

    res.status(200).json({
      data: ticket,
    });
  } catch (error) {
    console.error('Get Ticket By ID Error:', error);
    res.status(500).json({
      message: error.message,
      code: 'INTERNAL_ERROR',
    });
  }
};

/**
 * Update ticket by ID
 */
export const updateTicket = async (req, res) => {
  const { id } = req.params;
  const { title, icon, type } = req.body;

  try {
    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (icon !== undefined) updateData.icon = icon;
    if (type !== undefined) updateData.type = type;

    const ticket = await ticketDatasource.updateTicketById(
      id,
      req.user.id,
      updateData
    );

    if (!ticket) {
      return res.status(404).json({
        message: 'Ticket not found',
        code: 'TICKET_NOT_FOUND',
      });
    }

    res.status(200).json({
      message: 'Ticket updated successfully',
      data: ticket,
    });
  } catch (error) {
    console.error('Update Ticket Error:', error);
    res.status(500).json({
      message: error.message,
      code: 'INTERNAL_ERROR',
    });
  }
};

/**
 * Delete ticket by ID
 */
export const deleteTicket = async (req, res) => {
  const { id } = req.params;

  try {
    const ticket = await ticketDatasource.findTicketByIdAndUserId(
      id,
      req.user.id
    );

    if (!ticket) {
      return res.status(404).json({
        message: 'Ticket not found',
        code: 'TICKET_NOT_FOUND',
      });
    }

    const ticketSnapshot = ticket.title;

    await transactionDatasource.updateCategorySnapshot(id, ticketSnapshot);

    await ticketDatasource.deleteTicketById(id, req.user.id);

    res.status(200).json({
      message: 'Ticket deleted successfully',
      data: ticket,
    });
  } catch (error) {
    console.error('Delete Ticket Error:', error);
    res.status(500).json({
      message: error.message,
      code: 'INTERNAL_ERROR',
    });
  }
};
