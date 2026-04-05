const {Router}= require("express")
const authMiddleware=require("../middeware/auth.middleware")
const transactionController=require("../controller/transaction.controller")



/**
 * -POST /api/transactions
 * -create a new transaction
 */

const transactionRoutes=Router();

transactionRoutes.post("/",authMiddleware.authMiddleware,transactionController.createTransaction)

/**
 * -post /api/transactions/system/initial-funds
 * -creata initial funds transaction from system user
 
 */
transactionRoutes.post("/system/initial-funds",authMiddleware.authSystemUserMiddleware,transactionController.createInitialFundsTransaction)

module.exports=transactionRoutes