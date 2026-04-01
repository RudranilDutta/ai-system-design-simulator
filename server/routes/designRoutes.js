const express = require('express')
const router = express.Router()
const { getDesign } = require('../controllers/designController')

router.post('/generate', getDesign)

module.exports = router