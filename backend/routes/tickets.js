import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import Ticket from '../models/Ticket.js';

const router = express.Router();

// Get all tickets (admin sees all, user sees own)
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user.id };
    const tickets = await Ticket.find(filter).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single ticket (with permission check)
router.get('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (req.user.role !== 'admin' && ticket.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create ticket
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, priority } = req.body;
    const ticket = await Ticket.create({
      title,
      description,
      priority,
      userId: req.user.id,
      userEmail: req.user.email,
    });
    res.status(201).json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update ticket (status, priority, etc.) – admin only
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { status, priority } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete ticket – admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    await ticket.deleteOne();
    res.json({ message: 'Ticket deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add response to ticket (any authenticated user)
//response route for admin to respond to any ticket

// Add response
router.post('/:id/responses', protect, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || message.trim() === '') {
      return res.status(400).json({ message: 'Response message is required' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    // Permission check
    if (req.user.role !== 'admin' && ticket.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Build response – fallback to 'Unknown User' if name missing
    const response = {
      message: message.trim(),
      userName: req.user.name || 'Unknown User',
      isAdmin: req.user.role === 'admin',
    };

    ticket.responses.push(response);
    await ticket.save();

    res.json(ticket);
  } catch (err) {
    console.error('❌ Response error:', err);
    res.status(500).json({ message: err.message });
  }
});

export default router;