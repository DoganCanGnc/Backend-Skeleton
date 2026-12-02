const { Sequelize } = require('sequelize')
const config = require('../../config.json')

module.exports = new Sequelize(config.db,config.username,config.password,{
    dialect: config.dialect,
    host: config.host,
    pool:{
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 100000
    }
})