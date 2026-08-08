const express = require('express');
const Claim = require('../models/Claim');
const Report = require('../models/Report');
const Notification = require('../models/Notification');
const { requireAuth, requireAdmin } = require('../middlewares/auth');

const router = express.Router();

// POST /api/claims  { reportId, message }
router.post('/', requireAuth, async (req, res) => {
  try {
    const { reportId, message } = req.body;
    const report = await Report.findById(reportId);
    if (!report) return res.status(404).json({ error: 'Report not found' });
    if (String(report.user) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot claim your own report' });
    }

    const claim = await Claim.create({ report: reportId, claimant: req.user._id, message });
    res.status(201).json(await claim.populate('report claimant', 'title type name email'));
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'You already submitted a claim for this report' });
    }
    res.status(500).json({ error: 'Could not submit claim' });
  }
});

// GET /api/claims  (admin: all pending+ | user: their own claims)
router.get('/', requireAuth, async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { claimant: req.user._id };
  const claims = await Claim.find(filter)
    .sort({ createdAt: -1 })
    .populate('report')
    .populate('claimant', 'name email');
  res.json(claims);
});

// PUT /api/claims/:id/approve  (admin only)
router.put('/:id/approve', requireAuth, requireAdmin, async (req, res) => {
  const claim = await Claim.findById(req.params.id).populate('report');
  if (!claim) return res.status(404).json({ error: 'Claim not found' });

  claim.status = 'approved';
  await claim.save();

  const report = await Report.findById(claim.report._id);
  report.status = 'claimed';
  await report.save();

  await Notification.create({
    user: claim.claimant,
    report: report._id,
    message: `Your claim on "${report.title}" was approved. Please coordinate pickup with the transport desk.`,
  });

  res.json(claim);
});

// PUT /api/claims/:id/reject  (admin only)
router.put('/:id/reject', requireAuth, requireAdmin, async (req, res) => {
  const claim = await Claim.findById(req.params.id);
  if (!claim) return res.status(404).json({ error: 'Claim not found' });

  claim.status = 'rejected';
  await claim.save();

  await Notification.create({
    user: claim.claimant,
    report: claim.report,
    message: 'Your claim was reviewed and could not be verified. You can submit a new claim with more detail.',
  });

  res.json(claim);
});

module.exports = router;
