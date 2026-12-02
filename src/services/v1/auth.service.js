const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const config = require('../../../config.json')
const {User,Token} = require('../../models')
const {ApiError} = require('../../utils/api-error.js')
const {__error} = require('../../middlewares/logger.js')
const {NewDate} = require('../../utils/date.js')


const createAccessToken = async(user,device_id)=>{
    return new Promise(async(resolve,reject)=>{
        try{
            const token = await Token.findOne({where:{user_id: user.id,device_id: device_id,type: "ACCESS_TOKEN"}}).catch((err) => {
                __error('auth-service-createAccessToken-tokenFind', err.message, err)
                return reject(null)
            })
            if(token != null){
                const jwtToken = await jwt.sign({
                    user:{
                        id: user.id,
                        username: user.username,
                        device_id: device_id
                    },
                    token_type: "ACCESS_TOKEN"
                },
                   config.jwtSecret,
                {expiresIn: config.jwtExpire}
                )
                token.expires_at = NewDate(Date.now()+config.jwtExpire)
                token.token = jwtToken
                await token.save()
                return resolve(jwtToken)
            }else{
                const jwtToken = await jwt.sign({
                    user:{
                        id: user.id,
                        username: user.username,
                        device_id: device_id
                    },
                    token_type: "ACCESS_TOKEN"
                },
                config.jwtSecret,
                {expiresIn: config.jwtExpire}
                )
                await Token.create({token: jwtToken,user_id: user.id,device_id: device_id,type:"ACCESS_TOKEN",expires_at: NewDate(Date.now()+config.jwtExpire)})
                return resolve(jwtToken)
            }
        }catch(err){
            console.log(err)
            __error('auth-service-createAccessToken', err.message, err)
            return reject(null)
        }
    })
}

const createRefreshToken = async(user,device_id)=>{
    return new Promise(async(resolve,reject)=>{
        try{
            const token = await Token.findOne({where:{user_id: user.id,device_id: device_id,type: "REFRESH_TOKEN"}}).catch((err) => {//TOKEN TYPE EKLE
                __error('auth-service-createRefresToken-tokenFind', err.message, err)
                return reject(null)
            })
                if(token != null){
                    const jwtToken = await jwt.sign({},
                    config.jwtRefreshSecret,
                    {expiresIn: config.jwtRefreshExpire}
                    )
                    token.expires_at = NewDate(Date.now()+config.jwtRefreshExpire)
                    token.token = jwtToken
                    await token.save()
                    return resolve(jwtToken)
                }else{
                    const jwtToken = await jwt.sign({},
                    config.jwtRefreshSecret,
                    {expiresIn: config.jwtRefreshExpire}
                    )
                    await Token.create({token: jwtToken,user_id: user.id,device_id: device_id,type: 'REFRESH_TOKEN',expires_at: NewDate(Date.now()+config.jwtRefreshExpire)})
                    return resolve(jwtToken)
                }
        }catch(err){
            __error('auth-service-createRefreshToken', err.message, err)
            return reject(null)
        }
    })
}

exports.refresh = async(req)=>{
    const {refresh_token, device_id} = req.body
    const token = await Token.findOne({where:{token: refresh_token,type: "REFRESH_TOKEN"}}).catch((err) => {
        __error('auth-service-refresh-tokenFind', "unexpected error")
        throw new ApiError('unexpected error', 500)
    })
    if(token){
        const user = await User.findOne({where:{id: token.user_id}}).catch((err) => {
            __error('auth-service-refresh-tokenFind', "unexpected error")
            throw new ApiError('unexpected error', 500)
        })
        if(user){
            return {
                user:{
                    id: user.id,
                    username: user.username,
                    device_id: device_id
                },
                accessToken: await createAccessToken(user,device_id),
            }
        } else {
            __error('auth-service-refresh-tokenUser', "Refresh token does not exist.")
            throw new ApiError('User does not exist.', 500)
        }
    } else {
        __error('auth-service-refresh-tokenFind', "Refresh token does not exist.")
        throw new ApiError('Refresh token does not exist.', 500)
    }
}

exports.register = async (req) => {
    const {username , password, role} = req.body
    const user = await User.findOne({where: {username: username}}).catch((err) => {
        __error('auth-service-register-userFind', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
    if(user != null){
        __error('authentication-service-register', 'username taken')
        throw new ApiError('username taken', 500)
    }
    const hashPassword = await bcrypt.hash(password,8)
    return await User.create({username: username,password: hashPassword,role: role})
}

exports.login = async (req) => { 
    const {username , password ,device_id} = req.body
    const user = await User.findOne({where:{username: username}}).catch((err) => {
        __error('auth-service-login-tokenFind', err.message, err)
        throw new ApiError('unexpected error', 500)
    })
    if(user != null){
        if(await bcrypt.compare(password,user.password)){
            const accessToken = await createAccessToken(user,device_id).catch((message)=>{
                throw new ApiError(message??"unexpected error", message?400:500)
            })
            const refreshToken = await createRefreshToken(user,device_id).catch((message)=>{
                throw new ApiError(message??"unexpected error", message?400:500)
            })
            return {
                user:{
                    id: user.id,
                    username: user.username,
                    device_id: device_id,
                    role: user.role
                },
                accessToken: accessToken,
                refreshToken: refreshToken
            }
        }else{
            __error('authentication-service-login', 'Password does not match.')
            throw new ApiError("Password does not match.")
        }
        
    }else{
        __error('authentication-service-login', 'Username does not exist.')
        throw new ApiError('Username does not exist.', 500)
    }
}
