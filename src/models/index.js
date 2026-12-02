const sequelize = require('../config/dbConnect')
const Brand = require('./brands.model')(sequelize)
const Category = require('./categories.model')(sequelize)
const Relation = require('./relations.model')(sequelize)
const Token = require('./tokens.model')(sequelize)
const User = require('./users.model')(sequelize)

Category.belongsTo(Category,{foreignKey:'parent_id',as:'parent'})
Brand.belongsTo(Category,{foreignKey:'category_id',as:'category'})

Relation.belongsToMany(Brand,{through: 'relation_has_brand',foreignKey:'relation_id',as:'brands'})
Brand.belongsToMany(Relation,{through: 'relation_has_brand',foreignKey:'brand_id',as:'relations'})

Relation.hasMany(Category,{foreignKey:'relation_id',as:'category'})

User.hasMany(Token,{foreignKey:'user_id',as:'token'})
Token.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

const db = {
    sequelize,
    Brand,
    Category,
    Relation,
    Token,
    User
}
// why is this nescessary ?
module.exports = db