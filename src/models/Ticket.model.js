import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    createdBy: {
      _id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      email: {
        type: String,
        required: true,
      },
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    icon: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['incomes', 'expenses'],
      required: true,
    },
  },
  { timestamps: true }
);

// Index untuk mempercepat pencarian
ticketSchema.index({ 'createdBy._id': 1 });
ticketSchema.index({ type: 1 });
ticketSchema.index({ 'createdBy._id': 1, type: 1 });

const Ticket = mongoose.model('Ticket', ticketSchema, 'tickets');

export default Ticket;

