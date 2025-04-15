const express = require('express');
const router = express.Router();
const {ValidatingVideo} = require('../controllers/validVideoController');

router.post('/video', ValidatingVideo);

module.exports = router;
