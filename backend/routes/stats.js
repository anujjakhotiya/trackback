const express = require('express');
const Report = require('../models/Report');
const Claim = require('../models/Claim');
const { requireAuth, requireAdmin } = require('../middlewares/auth');

const router = express.Router();

// GET /api/stats  (admin only) - counts used on the admin dashboard
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const [statusCounts, categoryCounts, pendingClaims, totalReports] = await Promise.all([
    Report.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Report.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Claim.countDocuments({ status: 'pending' }),
    Report.countDocuments(),
  ]);

  res.json({
    totalReports,
    pendingClaims,
    byStatus: Object.fromEntries(statusCounts.map((s) => [s._id, s.count])),
    byCategory: categoryCounts.map((c) => ({ category: c._id, count: c.count })),
  });
});

module.exports = router;
