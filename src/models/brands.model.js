const { Sequelize } = require('sequelize')
const { NewDate } = require('../utils/date.js')

module.exports = (sequelize) => {
    return sequelize.define('brands', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true
        },
        name: {
            type: Sequelize.STRING,
            allowNull: false,
        },
        is_active: {
            type: Sequelize.BOOLEAN,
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
// Hooks u diğer koddan baktım



