const express = require('express');
const Report = require('../models/Report');
const { requireAuth, requireAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const { findAndLinkMatches } = require('../utils/matcher');

const router = express.Router();

function createReportHandler(type) {
  return async (req, res) => {
    try {
      const { title, category, description, location, date } = req.body;

      if (!title || !category || !description || !location || !date) {
        return res.status(400).json({ error: 'title, category, description, location and date are required' });
      }
      if (!Report.CATEGORIES.includes(category)) {
        return res.status(400).json({ error: `category must be one of: ${Report.CATEGORIES.join(', ')}` });
      }

      const report = await Report.create({
        user: req.user._id,
        type,
        title,
        category,
        description,
        location,
        date,
        imagePath: req.file ? `/uploads/${req.file.filename}` : null,
      });

      const match = await findAndLinkMatches(report);

      res.status(201).json({ report: await report.populate('user', 'name email'), autoMatched: Boolean(match) });
    } catch (err) {
      res.status(500).json({ error: 'Could not create report' });
    }
  };
}

// POST /api/reports/lost
router.post('/lost', requireAuth, upload.single('image'), createReportHandler('lost'));

// POST /api/reports/found
router.post('/found', requireAuth, upload.single('image'), createReportHandler('found'));

// GET /api/reports  (admin: everything | user: their own reports)
router.get('/', requireAuth, async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
  const reports = await Report.find(filter).sort({ createdAt: -1 }).populate('user', 'name email');
  res.json(reports);
});

// GET /api/reports/search?q=&type=&category=&location=
router.get('/search', async (req, res) => {
  const { q, type, category, location } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (location) filter.location = new RegExp(escapeRegex(location), 'i');

  let query;
  if (q) {
    query = Report.find({ ...filter, $text: { $search: q } }, { score: { $meta: 'textScore' } }).sort({
      score: { $meta: 'textScore' },
    });
  } else {
    query = Report.find(filter).sort({ createdAt: -1 });
  }

  const results = await query.limit(60).populate('user', 'name');
  res.json(results);
});

// GET /api/reports/matches/:reportId
router.get('/matches/:reportId', requireAuth, async (req, res) => {
  const report = await Report.findById(req.params.reportId);
  if (!report) return res.status(404).json({ error: 'Report not found' });
  if (!report.matchedWith) return res.json({ match: null });

  const match = await Report.findById(report.matchedWith).populate('user', 'name email');
  res.json({ match });
});

// PUT /api/reports/:id/status  (admin only)
router.put('/:id/status', requireAuth, requireAdmin, async (req, res) => {
  const { status } = req.body;
  const allowed = ['pending', 'matched', 'claimed', 'returned', 'unclaimed'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${allowed.join(', ')}` });
  }

  const report = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.json(report);
});

// DELETE /api/reports/:id  (owner or admin)
router.delete('/:id', requireAuth, async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found' });

  const isOwner = String(report.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized to delete this report' });
  }

  await report.deleteOne();
  res.json({ ok: true });
});

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = router;
