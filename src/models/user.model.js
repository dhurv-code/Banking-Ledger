const mongoose = require("mongoose")

const bcrypt = require("bcryptjs")

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is required for creating a user"],
        trim: true,
        lowercase: true,
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Invalid Email address"],
        unique: [true, "Email already exists"]
    },
    name: {
        type: String,
        required: [true, "Name is required to creatin account"]
    },
    password: {
        type: String,
        required: [true, "Password is required for creating an account"],
        minlength: [6, "Password should be at least 6 characters long"],
        select: false
    },

    // it tells whether the user is a system user(admin) or not, system user will be used for creating initial funds transaction
    systemUser:{
        type:Boolean,
        default:false,
        immutable:true,
        select:false   //because it is sensitive information
    }

}, {
    timestamps: true
}
)
// hashing the passowrd before saving user document to db
userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) {
        return next()
    }

    const hash = await bcrypt.hash(this.password, 10)
    this.password = hash
    return next
})

// comparing the password entered by user with the hashed password
userSchema.methods.comparePassword=async function(password){
    return await bcrypt.compare(password,this.password)
}

const userModel= mongoose.model("user",userSchema)

module.exports=userModel