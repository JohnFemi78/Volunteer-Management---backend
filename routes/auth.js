const express = require("express")
const router = express.Router();
const prisma = require("../helper/prisma");
const argon = require("argon2");
const jwt = require("jsonwebtoken");
const config = require("config");
const appSecret = config.get("appSecret");
const userSchema = require("../joischema/userschema");


// Login User
router.post("/login", async (req, res, next) => {
  try {
    // Validate inputs using JOI
    const {email, password} = req.body;

    // Validate User input using JOI
    const valResult = userSchema.userVal.validate(req.body, {
        abortEarly: false,
    })
    if (valResult.error) {
       return res.status(400).json({message:valResult.error.details});
    }

    // find user by email
    const user = await prisma.user.findUnique({
        where:{email:email}
    });
    console.log("user", user)
    if (!user) {
       return res.status(400).json({message:"User not found"}); 
    }

    // Verify passowrd uisng password Complexity
    const verifyPassword = await argon.verify(user.password, password)
    if (!verifyPassword)
        return res.status(400).json({message:"incorrect email or password"});

    
    const payLoad = {
        sub: user.id,
        email:user.email,
        role: user.role
    }
    const jwtOption = {expiresIn : "1d",} ;
    const token = jwt.sign(payLoad, appSecret,jwtOption);
    // if login is successfull
    return res.status(200).json({
      message: "Login successful", access_token: token, user:{
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next (error)
  }
});

module.exports = router;