// creting for blacklist the cookie so that hacker cant do transaction from one account to another account if account is not active

const mongoose=require("mongoose");
const tokenBlackListSchema=new mongoose.Schema({
    token:{
        type:String,
        required:[true,"Token is required for blacklisting"],

        unique:[true,"Token is already blacklisted"]
    },
    blacklistAt:{
        type:Date,
        default:Date.now,
        immutable:true
    }
},{
    timestamps:true
})
tokenBlackListSchema.index({ createdAt: 1 }, { 
    expireAfterSeconds: 60 * 60 * 24*3 //3days
})

const tokenBlackListModel=mongoose.model("tokenBlackList", tokenBlackListSchema)

module.exports=tokenBlackListModel




