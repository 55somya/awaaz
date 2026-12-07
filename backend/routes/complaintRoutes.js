const express = require('express');
const Complaint = require('../models/Complaint');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// Create a complaint (logged-in user)
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, category, hostel } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description and category are required' });
    }

    const complaint = await Complaint.create({
      title,
      description,
      category,
      hostel,
      createdBy: req.user.id,
    });

    res.status(201).json({ message: 'Complaint submitted', complaint });
  } catch (err) {
    res.status(400).json({ message: 'Could not create complaint', error: err.message });
  }
});

// My complaints
router.get('/my', protect, async (req, res) => {
  try {
    const complaints = await Complaint.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// All complaints (optional filters: status, category, hostel)
router.get('/', protect, async (req, res) => {
  try {
    const { status, category, hostel } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (hostel) filter.hostel = hostel;

    const complaints = await Complaint.find(filter)
      .populate('createdBy', 'name hostel')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// One complaint by id
router.get('/:id', protect, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate('createdBy', 'name hostel');
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.json(complaint);
  } catch (err) {
    res.status(400).json({ message: 'Invalid complaint id' });
  }
});

// Update complaint status (admin only)
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['submitted', 'in_progress', 'resolved'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Status must be submitted, in_progress or resolved' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    res.json({ message: 'Status updated', complaint });
  } catch (err) {
    res.status(400).json({ message: 'Invalid complaint id', error: err.message });
  }
});

module.exports = router;