const express = require('express')
const router = express.Router()
const status = require('http-status')
const i18n = require('i18n')
const i18nConfig = require('../../i18nConfig.json')
const {__error} = require('../middlewares/logger.js')
const {ApiError} = require('../utils/api-error.js')
const path = require('path');
const getIp = require('get-ip')
const {get_ip} = require('../utils/get-ip.js')
const geoip = require('geoip-lite')

router
    .use('/v1/:lang', (req,res,next) => {
        const ip = getIp()[0]
        if(ip != null){
            global.__clientInfo = {ip: ip,info: geoip.lookup(ip)}
        }
        if(i18nConfig.locales.includes(req.params.lang)){
            i18n.configure({
                locales: i18nConfig.locales ,
                directory: path.join(__dirname, '..', 'locales'),
                defaultLocale: req.params.lang,
                updateFiles: false,
                objectNotation: true,
                keySeparator: '.'
            });
            i18n.init(req, res);
            i18n.setLocale(req.params.lang)
            next();
        }else{
            __error('routers-api', 'locale not found')
            throw  new ApiError('locale not found', 400)
        }
        console.log(get_ip())
    })
    .use('/v1/:lang', require('./v1'))

router.get('/', (req, res) => {
    res.status(status.OK).json({ status: "UP", version: "1.0.0" })
})

module.exports = router