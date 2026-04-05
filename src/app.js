const express=require("express")
const cookieParser=require("cookie-parser")

const app=express()

app.use(express.json())

app.use(cookieParser())

// middleware to get json data from request for register adn login

// Routs importing
const authRouter=require("./routes/auth.routes")
const accountRouter=require("./routes/account.routes")
const transactionRoutes=require("./routes/transaction.routes")

// using the routes

app.get("/", (req,res)=>{
    res.send("Ledger Service is up and running")
})
app.use("/api/auth",authRouter)
app.use("/api/accounts",accountRouter)
app.use("/api/transaction",transactionRoutes)


module.exports=app;