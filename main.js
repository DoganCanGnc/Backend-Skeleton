const app = require("./app")
const sequelize = require('./src/config/dbConnect.js')

sequelize.authenticate().then(() => {
    console.log('DB connected.')
    sequelize.sync({ alter: true }).then(() => {
        console.log('Models Synced.')
        app.listen(5000, () => {
            console.log('Listening...')
        })
    })
})

