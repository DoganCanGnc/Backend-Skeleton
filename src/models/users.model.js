const { Sequelize } = require('sequelize')
const { NewDate } = require('../utils/date.js')

module.exports = (sequelize) => {
    return sequelize.define('users', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true
        },
        username: {
            type: Sequelize.STRING,
            allowNull: false,
        },
        password: {
            type: Sequelize.STRING,
            allowNull: false
        },
        role: {
            type: Sequelize.ENUM('USER','ADMIN','SUPER_ADMIN'),
            defaultValue: 'USER', 
            allowNull: false
        },
        created_at: {
            type: Sequelize.DATE,
        },
        updated_at: {
            type: Sequelize.DATE,
        }
    }, {
        timestamps: false,
        hooks: {
            beforeCreate: (value) => {
                value.created_at = NewDate();
                value.updated_at = NewDate();
            },
            beforeUpdate: (value) => {
                value.updatedAt = NewDate();
                value.updated_at = NewDate();
            }
        }
    });
}