const express = require('express');
const router = express.Router();
const {
  getStats,
  updateLinks,
  reorderSteps,
  updateStep,
  getFunnel,
} = require('../controllers/funnelController');

router.get('/stats', getStats);
router.get('/', getFunnel);
router.post('/update-links', updateLinks);
router.post('/reorder', reorderSteps);
router.patch('/steps/:id', updateStep);

module.exports = router;
