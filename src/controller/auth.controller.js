const userModel=require("../models/user.model")
const jwt=require("jsonwebtoken")
const tokenBlackListModel=require("../models/blackList.model")

 /** 
 *-creating user register controller
 *-API-->POST/api/auth/register
*/
async function userRegisterController(req,res){

    const{email,password,name}=req.body
    const isExist=await userModel.findOne({
        email:email
    })
    if(isExist){
        return res.status(422).json({
            message:"User already exist",
            status:"failed"
        })
    }
    const user=await userModel.create({
        email,password,name
    })
//     await sendEmail(
//       email,
//       "Welcome 🎉",
//       `Hello ${name}, your account is created successfully`
//     );
//     res.status(201).json({
//       message: "User registered successfully",
//       user
//     });

//   } catch (error) {
//     console.log(error);
//     res.status(500).json({
//       message: "Server error"
//     });
//   }
// }

    const token=jwt.sign({userId:user._id},process.env.JWT_SECRET,{expiresIn:"3d"})

    res.cookie("token",token)
    res.status(201).json({
        user:{
            _id:user._id,
            email:user,email,
            name:user.name
        }

    })
    

}

 /** 
 *-creating user login controller
 *-API-->POST/api/auth/login
*/

async function userLoginController(req,res){
    const{email,password}=req.body

    const user=await userModel.findOne({email}).select("+password")
    if(!user){
        return res.status(401).json({
            message:"Email or password is invalid"
        })
    }
    const isValidPassword=await user.comparePassword(password)
    if(!isValidPassword){
        return res.status(401).json({
            message:"Email or password is invalid"
        })
    }
    const token=jwt.sign({userId:user._id},process.env.JWT_SECRET,{expiresIn:"3d"})
    res.cookie("token",token)

    res.status(200).json({
        user:{
            _id:user._id,
            email:user.email,
            name:user.name
        }
    })
}

/**
 * -user logout controller
 * -post /api/auth/logout
 */

async function userLogoutController(req,res){
    const token=req.cookies.token|| req.header.authorization?.split(" ")[1]
    if(!token){

        return res.status(400).json({
            message:"User logged out successfully"
        })
    }
    res.cookie("token","")

    await tokenBlackListModel.create({
        token:token
    })
    res.status(200).json({
        message:"User logged out successfully"
    })
}


module.exports={
    userRegisterController,
    userLoginController,
    userLogoutController
}
