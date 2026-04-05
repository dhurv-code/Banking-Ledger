const userModel=require("../models/user.model")
const jwt=require("jsonwebtoken")
const tokenBlackListModel=require("../models/blackList.model")



async function authMiddleware(req,res,next){

    const token=req.cookies.token|| req.header.authorization?.split(" ")[1]
    if(!token){
        return res.status(401).json({
            message:"unauthoized access , token is missing"
        })
    }
    const isBlackListed=await tokenBlackListModel.findOne({token})
    if(isBlackListed){
        return res.status(401).json({
            message:"Unauthorized access, token is invalid"
        })
    }

    // verifying the token

    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET)

        // matching the user from the token
        const user=await userModel.findById(decoded.userId)
        req.user=user

        return next()



    }catch(err){
        return res.status(401).json({
            message:"Unauthorized access, token is invalid"
        })
    }

}

async function authSystemUserMiddleware(req,res,next){
    const token=req.cookies.token|| req.header.authorization?.split(" ")[1]
    if(!token){
        return res.status(401).json({
            message:"unauthoized access , token is missing"
        })
    }
    const isBlackListed=await tokenBlackListModel.findOne({token})
    if(isBlackListed){
        return res.status(401).json({
            message:"Unauthorized access, token is invalid"
        })
    }
    // verifying the token

    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET)

        // matching the user from the token
        const user=await userModel.findById(decoded.userId)
        select("+systemUser")
        if(!user.systemUser){
            return res.status(403).json({
                message:"Forbidden access not a system user"
            })

        }
        req.user=user

        return next()



    }catch(err){
        return res.status(401).json({
            message:"Unauthorized access, token is invalid"
        })
    }

}

module.exports={authMiddleware,authSystemUserMiddleware}