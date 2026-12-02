const express = require('express')
const router = express.Router()
const controller = require('../../controllers/v1/uploads.controller.js')
const validation = require('../../validations/v1/uploads.validation.js')
const validator = require('../../middlewares/validator.js')
const authenticate = require('../../middlewares/authentication.js')

router.post('/',authenticate,validator(validation.uploadFile), controller.uploadFile)
router.get('/:id',authenticate,validator(validation.getFile), controller.getFile)

module.exports = router