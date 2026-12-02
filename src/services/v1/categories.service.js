const config = require('../../../config.json')
const { __error } = require('../../middlewares/logger.js')
const { paginator,aggPaginator } = require('../../utils/paginator')
const {ApiError} = require('../../utils/api-error')
const { Brand, Category } = require('../../models')

exports.create = async (req) => {
    return await Category.create(req.body).catch((err) => {
        __error('categories-service-create', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.get = async (req) => {
    return await Category.findByPk(req.params.id, { include: [{ model: Category, as: 'parent' }] }).catch((err) => {
        __error('categories-service-get', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.gets = async (req) => {
    return await paginator(Category, req.query, [{ model: Category, as: 'category' }]).catch((err) => {
        __error('categories-service-gets', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.aggGets = async (req) => {
    return await aggPaginator(`
        SELECT c.id, c.name, c.is_active, c.created_at, c.updated_at, c.parent_id, 
            JSON_OBJECT(
                'id', p.id, 'name', p.name
            ) AS parent
        FROM categories c
        LEFT JOIN categories p ON p.id = c.parent_id
        GROUP BY c.id
    `, req.query).catch((err) => {
        __error('categories-service-aggGets', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.aggPaginateGets = async (req) => {
    return await aggPaginator(`
        SELECT c.id, c.name, c.is_active, c.created_at, c.updated_at, c.parent_id, 
            JSON_OBJECT(
                'id', p.id, 'name', p.name
            ) AS parent
        FROM categories c
        LEFT JOIN categories p ON p.id = c.parent_id
        GROUP BY c.id
    `, req.query).catch((err) => {
        __error('categories-service-aggPaginateGets', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.update = async (req) => {
    const category = await Category.findByPk(req.params.id, { include: [{ model: Category, as: 'parent' }] }).catch((err) => {
        __error('categories-service-update', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
    const body = req.body
    Object(body).map((key) => {
        category[key] = body
    })
    return await category.save()
}

exports.delete = async (req) => {
    await Category.destroy({where:{id: req.params.id}}).catch((err) => {
        __error('categories-service-delete', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
    return ''
}