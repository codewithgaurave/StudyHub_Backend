const express = require('express');
const { getHomeDashboard } = require('../controllers/home.controller');
const { optionalAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', optionalAuth, getHomeDashboard);

module.exports = router;
