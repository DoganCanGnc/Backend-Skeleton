const config = require('../../../config.json')
const { __error } = require('../../middlewares/logger.js')
const { paginator,aggPaginator } = require('../../utils/paginator')
const {ApiError} = require('../../utils/api-error')
const { Brand, Category, Relation, sequelize } = require('../../models')

exports.create = async (req) => {
    const category = await Category.findOne({where: {id: req.body.category_id}}).catch((err) => {
        __error('relations-service-create-categoryfind', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
    const brand = await Brand.findOne({where: {id: req.body.brand_id}}).catch((err) => {
        __error('relations-service-create-brandfind', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
    let relation
    try {
        await sequelize.transaction(async (t) => {
            relation = await Relation.create(req.body, { transaction: t }).catch((err) => {
                __error('relations-service-create', err.message, err)
                throw new ApiError('unexpected error', 500)
            })
            if (category != null) {
                await relation.addCategory(category, { transaction: t }).catch((err) => {
                    __error('relations-service-create-addcategory', err.message, err)
                    throw new ApiError('unexpected error', 500)
                })
            }
            if (brand != null) {
                await relation.addBrands(brand, { transaction: t }).catch((err) => {
                    __error('relations-service-create-addbrands', err.message, err)
                    throw new ApiError('unexpected error', 500)
                })
            }
        })
    }
    catch (err) {
        __error('relations-service-create-rollback', err.message, err)
        throw new ApiError('unexpected error', 500)
    }
    return relation
}

exports.get = async (req) => {
    return await Relation.findByPk(req.params.id, { include: [{ model: Category, as: 'category' },{ model: Brand, as: 'brands' }] }).catch((err) => {
        __error('relations-service-get', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.gets = async (req) => {
    return await paginator(Category, req.query, [{ model: Category, as: 'category' },{ model: Brand, as: 'brands' }]).catch((err) => {
        __error('relations-service-gets', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
}
//I stole the concat from the original
exports.aggGets = async (req) => {
    return await aggPaginator(`
        SELECT r.id, r.name, r.created_at, r.updated_at, 
        CAST(
            CONCAT(
                '[',
                    GROUP_CONCAT(
                        DISTINCT JSON_OBJECT(
                            'id', c.id,
                            'name', c.name,
                            'is_active', c.is_active,
                            'created_at', c.created_at,
                            'updated_at', c.updated_at,
                            'parent_id', c.parent_id,
                            'relation_id', c.relation_id
                        )
                    ),
                ']'
            )
        AS JSON) AS categories,
        CAST(
            CONCAT(
                '[',
                    GROUP_CONCAT(
                        DISTINCT JSON_OBJECT(
                            'id', b.id,
                            'name', b.name,
                            'is_active', b.is_active,
                            'created_at', b.created_at,
                            'updated_at', b.updated_at,
                            'category_id', b.category_id
                        )
                    ),
                ']'
            )
        AS JSON) AS brands
        FROM relations r
        LEFT JOIN categories c ON c.relation_id = r.id
        LEFT JOIN relation_has_brand rb ON rb.relation_id = r.id
        LEFT JOIN brands b ON b.id = rb.brand_id
        WHERE r.id > 0
        ${req.query.relations ? `AND r.id IN (${req.query.relations})` : ''}
        ${req.query.categories ? `AND c.id IN (${req.query.categories})` : ''}
        ${req.query.brands ? `AND b.id IN (${req.query.brands})` : ''}
        GROUP BY r.id
    `, req.query).catch((err) => {
        __error('relations-service-aggGets', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.aggPaginateGets = async (req) => {
    return await aggPaginator(`
        SELECT r.id, r.name, r.created_at, r.updated_at, 
        CAST(
            CONCAT(
                '[',
                    GROUP_CONCAT(
                        DISTINCT JSON_OBJECT(
                            'id', c.id,
                            'name', c.name,
                            'is_active', c.is_active,
                            'created_at', c.created_at,
                            'updated_at', c.updated_at,
                            'parent_id', c.parent_id,
                            'relation_id', c.relation_id
                        )
                    ),
                ']'
            )
        AS JSON) AS categories,
        CAST(
            CONCAT(
                '[',
                    GROUP_CONCAT(
                        DISTINCT JSON_OBJECT(
                            'id', b.id,
                            'name', b.name,
                            'is_active', b.is_active,
                            'created_at', b.created_at,
                            'updated_at', b.updated_at,
                            'category_id', b.category_id
                        )
                    ),
                ']'
            )
        AS JSON) AS brands
        FROM relations r
        LEFT JOIN categories c ON c.relation_id = r.id
        LEFT JOIN relation_has_brand rb ON rb.relation_id = r.id
        LEFT JOIN brands b ON b.id = rb.brand_id
        WHERE r.id > 0
        ${req.query.relations ? `AND r.id IN (${req.query.relations})` : ''}
        ${req.query.categories ? `AND c.id IN (${req.query.categories})` : ''}
        ${req.query.brands ? `AND b.id IN (${req.query.brands})` : ''}
        GROUP BY r.id
    `, req.query).catch((err) => {
        __error('relations-service-aggPaginateGets', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.update = async (req) => {
    const category = await Category.findOne({where: {id: req.body.category_id}}).catch((err) => {
        __error('relations-service-update-categoryFind', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
    const brand = await Brand.findOne({where: {id: req.body.brand_id}}).catch((err) => {
        __error('relations-service-update-brandFind', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
    let relation = await Relation.findOne({where: {id: req.params.id}}).catch((err) => {
        __error('relations-service-update-relationFind', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
    try {
        await sequelize.transaction(async (t) => {
            await relation.removeCategory(await relation.getCategory(), { transaction: t })
            await relation.removeBrands(await relation.getBrands(), { transaction: t })
            if (category != null) {
                await relation.addCategory(category, { transaction: t }).catch((err) => {
                    __error('relations-service-update-categoryAdd', err.message, err)
                    throw new ApiError('unexpected error', 500)
                })
            }
            if (brand != null) {
                await relation.addBrands(brand, { transaction: t }).catch((err) => {
                    __error('relations-service-update-brandAdd', err.message, err)
                    throw new ApiError('unexpected error', 500)
                })
            }
        })
    }
    catch (err) {
        __error('relations-service-update', err.message, err)
        throw new ApiError('unexpected error', 500)
    }
    relation.name = req.body.name
    return await relation.save()
}

exports.delete = async (req) => {
    const relation = Relation.findByPk(req.params.id)

    try {
        await sequelize.transaction(async (t) => {
            await relation.removeCategories(await relation.getCategories(), { transaction: t })
            await relation.removeBrands(await relation.getBrands(), { transaction: t })
            await Relation.destroy({where: {id: relation.id}}).catch((err) => {
                __error('relations-service-delete', err.message, err)
                throw new ApiError('unexpected error', 500)
            })
        })
    } catch (err){
        __error('relations-service-delete', err.message, err)
        throw new ApiError('unexpected error', 500)
    }
    return ''
}