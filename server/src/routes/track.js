const express = require('express');
const router = express.Router();
const { postVisit, postClick } = require('../controllers/trackController');

router.post('/visit', postVisit);
router.post('/click', postClick);

module.exports = router;
