const mongoose=require("mongoose")

const transactionSchema=new mongoose.Schema({
    fromAccount:{
        type:mongoose.Schema.Type.ObjectId,
        ref:"account",
        required:[true,"From account is required for creating a transaction"],
        index:true
    },
    toAccount:{
        type:mongoose.Schema.Type.ObjectId,
        ref:"account",
        required:[true,"From account is required for creating a transaction"],
        index:true
    },
    status:{
        type:String,
        enum:{
            values:["Pending","Completed","Failed","Reversed"],
            message:"status can be either Pending,Completed,Failed or Reversed",
        },
            default:"Pending"
    },
    amount:{
        type:Number,
        required:[true,"Amount is required for creating a transaction"],
        min:[0.01,"Amount must be a positive number"]
    },
    IdempotencyKey:{
        type:String,
        required:[true,"Idempotency key is required for creating a transaction"],
        index:true,
        unique:true
    }
},{
    timestamps:true
})

const transactionModel=mongoose.model("transaction",transactionSchema)


module.exports=transactionModel