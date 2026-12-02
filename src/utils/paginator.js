const { Sequelize } = require('../config/dbConnect.js')
const { sequelize } = require("../models")
const { __error } = require('../middlewares/logger.js')
const { ApiError } = require('../utils/api-error')

exports.paginator = async (model, query, include) => {
    if (query.paginate == 1) {
        const data = await model.findAll({
            limit: Number(query.limit),
            offset: query.page - 1,
            include: include
        }).catch((err) => {
            __error('utils-paginator', err.message, err)
            throw new ApiError('unexpected error', 500)
        })
        return {
            data: data,
            pagination_info: {
                page: query.page,
                total: await model.count(),
                limit: query.limit,
                per_page: Math.ceil(await model.count() / query.limit)
            }
        }
    } else {
        const data = await model.findAll({}).catch((err) => {
            __error('utils-paginator', err.message, err)
            throw new ApiError('unexpected error', 500)
        })
        return data
    }

}

exports.aggPaginator = async (rawQuery, query) => {
    if (query.page != null && query.limit != null) {
        const promise = await Promise.all([
            sequelize.query(
                `SELECT count(1) AS count FROM (${rawQuery}) count`,
                {
                    type: Sequelize.QueryTypes.SELECT
                }
            ),
            sequelize.query(`SELECT * FROM (${rawQuery}) a LIMIT :page,:limit`,
                {
                    type: Sequelize.QueryTypes.SELECT,
                    replacements: {
                        page: query.page - 1,
                        limit: query.limit
                    }
                }
            )
        ])
        return {
            data: promise[1],
            pagination_info: {
                page: query.page,
                total: promise[0][0].count,
                limit: query.limit,
                per_page: Math.ceil(promise[0][0].count / query.limit)
            }
        }
    } else {
        return await sequelize.query(`SELECT * FROM (${rawQuery}) a` ,
            {
                type: Sequelize.QueryTypes.SELECT
            }
        )
    }
}