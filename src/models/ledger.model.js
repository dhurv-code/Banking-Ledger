const mongoose=require("mongoose")

const ledgerSchema=new mongoose.Schema({
    account:{
        type:mongoose.Schema.Type.ObjectId,
        ref:"account",
        required:[true,"Ledger must be requried with an account"],
        index:true,
        immutable:true
    },
    amount:{
        type:Number,
        required:[true,"Amount is required for creating a ledger"],
        immutable:true
    },
    transaction:{
        type:mongoose.Schema.Types.OnjectId,
        ref:"transaction",
        required:[true,"Transaction is required for creating a ledger"],
        index:true,
        immutable:true
    },
    type:{
        type:String,
        enum:{
            values:["Credit","Debit"],
            messages:"Types can be either credit or debit",
        },
        required:[true,"Ledger type is requried"],
        immutable:true

    }
})


// to prevent the modification of ledger in future we are creating a function 

function preventLedgerModification(){
    throw new Error("Ledger entries are immutable and cannot be modified or deleted");
}

// when to use preventLedgerModification function
ledgerSchema.pre('findOneAndUpdate',preventLedgerModification);
ledgerSchema.pre('updateOne',preventLedgerModification);
ledgerSchema.pre('deleteOne',preventLedgerModification);
ledgerSchema.pre('remove',preventLedgerModification);
ledgerSchema.pre('deleteMany',preventLedgerModification);
ledgerSchema.pre('updateMany',preventLedgerModification);
ledgerSchema.pre('findOneAndDelete',preventLedgerModification);
ledgerSchema.pre('findOneAndRemove',preventLedgerModification);


const ledgerModel=mongoose.model('ledger',ledgerSchema)
module.exports=ledgerModel;