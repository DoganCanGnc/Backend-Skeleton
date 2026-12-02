const express = require('express')
const router = express.Router()
const controller = require('../../controllers/v1/relations.controller.js')
const validation = require('../../validations/v1/relations.validation.js')
const validator = require('../../middlewares/validator.js')
const authenticate = require('../../middlewares/authentication.js')

router
    .route('/')
    .post(authenticate,validator(validation.create), controller.create)
    .get(authenticate,validator(validation.gets), controller.gets)

router
    .route('/agg-gets')
    .get(authenticate,validator(validation.aggGets), controller.aggGets)

router
    .route('/agg-paginate-gets')
    .get(authenticate,validator(validation.aggPaginateGets), controller.aggPaginateGets)

router
    .route('/:id')
    .get(authenticate,validator(validation.get), controller.get)
    .put(authenticate,validator(validation.update), controller.update)
    .delete(authenticate,validator(validation.delete), controller.delete)

module.exports = router