const { Sequelize } = require('sequelize')
const { NewDate } = require('../utils/date.js')

module.exports = (sequelize) => {
    return sequelize.define('tokens', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true
        },
        token: {
            type: Sequelize.STRING,
            allowNull: false,
        },
        device_id: {
            type: Sequelize.STRING,
            allowNull: false
        },
        type: {
            type: Sequelize.ENUM('ACCESS_TOKEN','REFRESH_TOKEN'),
            defaultValue: 'ACCESS_TOKEN', 
            allowNull: false
        },
        user_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: {
                model: 'Users', 
                key: 'id'
            }
        },
        expires_at: {
            type: Sequelize.DATE,
            allowNull: false,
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