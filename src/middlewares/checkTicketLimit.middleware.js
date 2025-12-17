import * as subscriptionDatasource from '../datasource/subscription.datasource.js';
import * as ticketDatasource from '../datasource/ticket.datasource.js';

/**
 * Middleware to check if user has reached ticket limit
 * Must be used after authMiddleware
 */
export const checkTicketLimit = async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        message: 'Unauthorized: User not found in request',
        code: 'USER_NOT_FOUND',
      });
    }

    const userId = req.user.id;

    // Get active subscription
    const subscription = await subscriptionDatasource.findActiveSubscriptionByUserId(userId);

    if (!subscription) {
      return res.status(403).json({
        message: 'No active subscription found',
        code: 'NO_SUBSCRIPTION',
      });
    }

    // Validate subscription.limitTicket (avoid undefined/null logic errors)
    const ticketLimit = Number(subscription.limitTicket);

    if (isNaN(ticketLimit)) {
      return res.status(500).json({
        message: 'Invalid subscription configuration: limitTicket must be a number',
        code: 'INVALID_SUBSCRIPTION_LIMIT',
      });
    }

    // If limitTicket === 0, unlimited tickets allowed
    if (ticketLimit === 0) {
      return next();
    }

    // Count how many tickets the user has created
    const currentTicketCount = await ticketDatasource.countTicketsByUserId(userId);

    if (currentTicketCount >= ticketLimit) {
      return res.status(403).json({
        message: `Ticket limit reached`,
        code: 'TICKET_LIMIT_REACHED',
        limit: ticketLimit,
        current: currentTicketCount,
      });
    }

    next();

  } catch (error) {
    console.error('Check Ticket Limit Error:', error);
    return res.status(500).json({
      message: 'Error checking ticket limit',
      code: 'INTERNAL_ERROR',
      error: error.message,
    });
  }
};
