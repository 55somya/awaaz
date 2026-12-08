const express = require('express');
const Complaint = require('../models/Complaint');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { addPriority } = require('../utils/priority');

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
// All complaints (filters: status, category, hostel, overdue; sort=priority)
router.get('/', protect, async (req, res) => {
  try {
    const { status, category, hostel, sort, overdue } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (hostel) filter.hostel = hostel;

    const complaints = await Complaint.find(filter)
      .populate('createdBy', 'name hostel')
      .sort({ createdAt: -1 });

    let result = complaints.map(addPriority);

    if (overdue === 'true') {
      result = result.filter((c) => c.isOverdue);
    }
    if (sort === 'priority') {
      result.sort((a, b) => b.priorityScore - a.priorityScore);
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});
// Find similar open complaints (duplicate detection)
router.get('/similar', protect, async (req, res) => {
  try {
    const { title, category, hostel } = req.query;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const filter = { status: { $ne: 'resolved' } };
    if (category) filter.category = category;
    if (hostel) filter.hostel = hostel;

    const candidates = await Complaint.find(filter).limit(100);

    const stopWords = ['the', 'and', 'for', 'not', 'are', 'was', 'has', 'have', 'with', 'from', 'this', 'that', 'since', 'in', 'is', 'at'];
    const getWords = (text) =>
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 2 && !stopWords.includes(w));

    const queryWords = new Set(getWords(title));

    const results = candidates
      .map((c) => {
        const words = new Set(getWords(c.title + ' ' + c.description));
        let common = 0;
        queryWords.forEach((w) => {
          if (words.has(w)) common++;
        });
        const score = queryWords.size ? common / queryWords.size : 0;
        return { complaint: c, score };
      })
      .filter((r) => r.score >= 0.4)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    res.json(
      results.map((r) => ({
        _id: r.complaint._id,
        title: r.complaint.title,
        status: r.complaint.status,
        upvoteCount: r.complaint.upvotes.length,
        similarity: Math.round(r.score * 100),
      }))
    );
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

// Upvote / remove upvote (toggle)
router.post('/:id/upvote', protect, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const userId = req.user.id;
    const index = complaint.upvotes.findIndex((u) => u.toString() === userId);

    if (index === -1) {
      complaint.upvotes.push(userId);
    } else {
      complaint.upvotes.splice(index, 1);
    }

    await complaint.save();

    res.json({
      message: index === -1 ? 'Upvoted' : 'Upvote removed',
      upvoteCount: complaint.upvotes.length,
    });
  } catch (err) {
    res.status(400).json({ message: 'Invalid complaint id', error: err.message });
  }
});
module.exports = router;