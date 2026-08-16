const express = require('express');
const { getAppConfig } = require('../controllers/config.controller');

const router = express.Router();

router.get('/', getAppConfig);

module.exports = router;
