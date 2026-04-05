const express=require('express')
const authController=require("../controller/auth.controller")
const router=express.Router()


// as we are created middleware in app.js as /api/aut
// so this route will be ->>>>api/auth/register
router.post("/register",authController.userRegisterController)

// now we are creating for login API->>POST/api/auth/login
router.post("/login",authController.userLoginController)

/**
 * -post/api/auth/logout
 */

router.post("/logout",authController.userLogoutController)

module.exports=router