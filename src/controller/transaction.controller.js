// steps for transaction flow
// 1 - validate request
// 2 - validate idempotency key
// 3 - check account status
// 4 - derive sender balance from ledger
// 5 - create transaction(pending)
// 6 - create debit ledger
// 7 - create credit ledger
// 8 - mark transaction completed
// 9 - commit mongodb session
// 10 - send email notification


const transactionModel = require("../models/transaction.model")
const ledgerModel = require("../models/ledger.model")
const accountModel = require("../models/account.model")
const mongoose = require("mongoose")

async function createTransaction(req, res) {


    /**
     * -This below code is for validating the request 
     */
    const { fromAccount, toAccount, amount, IdempotencyKey } = req.body
    if (!fromAccount || !toAccount || !amount || !IdempotencyKey) {
        return res.status(400).json({
            message: "FromAccount, toAccount, amount and idempotencyKey are required"

        })
    }

    /**
     * 1-To verifying the existance of from and to accound
     */

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount,
    })
    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

    if (!fromUserAccount || !toUserAccount) {
        return res.status(400).json({
            message: "invalid fromAccount or toAccount"

        })
    }

    /**
     * 2-validating the idempotency key
     */

    const isTransactionAlreadyExist = await transactionModel.findOne({
        idempotencyKey: IdempotencyKey
    })

    if (isTransactionAlreadyExist) {
        if (isTransactionAlreadyExist.status === "Completed") {
            return res.status(200).json({
                message: "Transaction already completed",
                transaction: isTransactionAlreadyExist
            })
        }
        if (isTransactionAlreadyExist.status === "Pending") {
            return res.status(200).json({
                message: "Transaction is in pending state",
            })
        }
        if (isTransactionAlreadyExist.status === "Failed") {
            return res.status(500).json({
                message: "Transaction already failed, please try again"
            })
        }
        if (isTransactionAlreadyExist.status === "Reversed") {
            return res.status(500).json({
                message: "Transaction already reversed, please try again"
            })
        }
    }

    /**
     * 3-Checking account status for the whether account is frozen or closed
     */

    if (fromUserAccount.status !== "Active" || toUserAccount.status != "Active") {
        return res.status(400).json({
            message: "Both from and to account must be active to preoceed the transaction"
        })
    }
    /**
     * 4-derive sender balance from ledger
     */
    const balance = await fromUserAccount.getBalance()
    if (balance < amount) {
        return res.status(400).json({
            message: `Insufficient balance in the sender account.Current balabce is ${balance}.Requested amount is ${amount}`
        })
    }


    /**
     * 5-creating transaction 
     */
    // after step 5 eiterh all will complete at once or none will complete from it.
    // it is mendatory to avoid inconsistency in the database.
    // thats why mongodb provide the *startSession* after this all will complte at once or none will complete 

}

async function createInitialFundsTransaction(req, res){
    const { toAccount, amount, IdempotencyKey } = req.body
    if (!toAccount || !amount || !IdempotencyKey) {
        return res.status(400).json({
            message: "Missing required fields"
        })
    }

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })
    if (!toUserAccount) {
        return res.status(400).json({
            message: "Invalid toAccount"
        })
    }

    // creating transaction from system user

    const fromUserAccount = await accountModel.findOne({
        systemUser: true,
        user: req.user._id
    })

    if (!fromUserAccount) {
        return res.status(400).json({
            message: "System user account not found"
        })
    }
    let transaction;

    try{

    
    const session = await mongoose.startSession()
    session.startTransaction()

    transaction = await transactionModel.create([{
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        IdempotencyKey,
        status: "Pending"
    }], {session})[ 0 ]

/**
* 6-creating debit ledger entry
*/
    const debitLedgerEntry = await ledgerModel.create([{
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "Debit"
    }], { session })

    /**
     * 7-creating credit ledger entry
     */

    const creditLedgerEntry = await ledgerModel.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "Credit"

    }], { session })


    await transactionModel.findOneAndUpdate(
        {_id: transaction._id},
        {status: "Completed"}, 
        {session}
    )


    transaction.status = "Completed"
    await transaction.save({ session })

    await session.commitTransaction()
    session.endSession()
    }catch(err){
        return res.status(400).json({
            message:"transaction is pending due to some error, please try again later"
        })
    }

    return res.status(201).json({
        message: "Initial funds transaction created successfully",
        transaction: transaction
    })
}



    module.exports = {
        createTransaction,
        createInitialFundsTransaction
    }