const mongoose = require("mongoose")
const ledgerModel = require("./models/ledger.model")

const accountSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: [true, "User is required"],
        index: true  //because we want fast searhing for the users
    },
    status: {
        type: String,
        enum: {
            values: ["Active", "Closed", "Froezen"],
            message: "Status must be active ,frozen or closed",
        },
        default: "Active"
    }, currency: {
        type: String,
        required: [true, "Currency is required for creating an account"],
        default: "INR"
    }

}, {
    timestamp: true
})

// below line is used fir the fetching the result based of eitehr user or status for making the searching fast

accountSchema.index({ user: 1, status: 1 })

accountSchema.methods.getBalance = async function () {
    const balanceData = await ledgerModel.aggregate([
        { $match: { account: this._id } }, //fetching the matching ledger entries  

        // now creating groups for debit and cresots fir the sum afetr the sum we subtract both
        {
            $group: {
                _id: null,
                totalDebit: {
                    $sum: {
                        $cond: [
                            {
                                $eq: ["$type", "Debit"]
                            },
                            "$amount",
                            0
                        ]
                    }
                },
                totalCredit: {
                    $sum: {
                        $cond: [
                            {
                                $eq: ["$type", "Credit"]
                            },
                            "$amount",
                            0
                        ]
                    }
                }
            }
        },
        {
            $project: {
                _id: 0,
                balance: { $subtract: ["$totalCredit", "$totalDebit"] }
            }
        }
    ])

    if(balanceData.length===0){
        return 0

    }
    return balanceData[0].balance

}

const accountModel = mongoose.model("account", accountSchema)


module.exports = accountModel