const config = require('../../../config.json')
const { __error} = require('../../middlewares/logger.js')
const { paginator,aggPaginator } = require('../../utils/paginator')
const {ApiError} = require('../../utils/api-error')
const {Brand,Category} = require('../../models')

exports.create = async (req) => {
    return await Brand.create(req.body).catch((err)=>{
        __error('brands-service-create',err.message,err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.get = async (req) => {
    return await Brand.findByPk(req.params.id,{include:[{model: Category,as: 'category'}]}).catch((err)=>{
        __error('brands-service-get',err.message,err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.gets = async (req) => {
    return await paginator(Brand,req.query,[{model:Category,as:'category'}]).catch((err)=>{
        __error('brands-service-gets',err.message,err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.aggGets = async (req) => {
    return await aggPaginator(`
        SELECT b.id, b.name, b.is_active, b.created_at, b.updated_at, b.category_id, 
            JSON_OBJECT(
                'id', c.id, 'name', c.name
            ) AS category
        FROM brands b
        LEFT JOIN categories c ON c.id = b.category_id
        GROUP BY b.id
    `,req.query).catch((err)=>{
        __error('brands-service-aggGets',err.message,err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.aggPaginateGets = async (req) => {
    return await aggPaginator(`
    SELECT b.id, b.name, b.is_active, b.created_at, b.updated_at, b.category_id, 
        JSON_OBJECT(
            'id', c.id, 'name', c.name
        ) AS category
    FROM brands b
    LEFT JOIN categories c ON c.id = b.category_id
    GROUP BY b.id
    `,req.query).catch((err)=>{
        __error('brands-service-aggPaginateGets',err.message,err)
        throw new ApiError('unexpected error', 500)
    })
}

exports.update = async (req) => {
    const brand = await Brand.findById(req.params.id,{include:[{model: Category,as: 'category'}]}).catch((err)=>{
        __error('brands-service-update',err.message,err)
        throw new ApiError('unexpected error', 500)
    })
    const body = req.body
    Object(body).map((key)=>{
        brand[key]=body
    })
    return await brand.save()
}

exports.delete = async (req) => {
    await Brand.destroy({where:{id: req.params.id}}).catch((err)=>{
        __error('brands-service-delete',err.message,err)
        throw new ApiError('unexpected error', 500)
    })
    return ''
}