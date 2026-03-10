const express = require('express');
const router = express.Router();
const prisma = require("../helper/prisma");
const argon = require("argon2");
const userSchema = require("../joischema/userschema")
const checkRoles = require("../middleware/checkRole");
const auth = require("../middleware/auth");


// create user
router.post("/register", async (req, res, next) => {
  try {
    // user Validate of inputs using joi
    const valResult = userSchema.userVal.validate(req.body, {
      abortEarly: false,
    });
    if (valResult.error) {
      return res.status(400).json({message:valResult.error.details}); 
    }

    // Password Complexity Validation
    const pwdResult = userSchema.passwordVal.validate(req.body.password);
    if (pwdResult.error) {
      return res.status(400).json({message: pwdResult.error.details});
    }

    const {email, password, firstName, lastName} = req.body;

    // check if user already exist
    const existingUser = await prisma.user.findFirst({
        where: {email : email.toLowerCase()}  
    });
    if (existingUser) {
        return res.status(400).json({message:"User already exist"})
    }

    // hash user password
    const hashedPassword = await argon.hash(password);

    // create user
    const user = await prisma.user.create({
        data:{
            email:email.toLowerCase(),
            password: hashedPassword,
            firstName,
            lastName
        }
    })
    if (!user) {
        return res.status(400).json({message:"Failed to register user"});
    }
    return res.status(201).json({message:"User registered successfully",
        user: {id: user.id, email: user.email}
    });
  } catch (error) {
    next(error);
  }

});

// update User by ID
router.put("/update/:id", checkRoles("ADMIN", "MANAGER"),  async (req, res, next) => {
  try {
    const { id } = req.params;
    const {email, firstName, lastName, phone} = req.body;
    const updatedUser = await prisma.user.update({
      where: {id : parseInt(id)},
      data: {
        email,
        firstName,
        lastName,
        phone    
      }
      });
    if (!updatedUser) {
      return res.status(400).json({message:"Failed to update user"});
    }
    return res.status(200).json({message:"User updated successfully"});
  } catch (error) {
    next(error);
  }
});

// Get all Users
router.get("/all", auth, checkRoles("ADMIN"), async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
        select: {
            firstName: true,
            lastName: true,
            email: true
        }
    });

    if (!users) {
      return res.status(400).json({message:"Users not found"})
    };
    return res.status(200).json(users);
    
  } catch (error) {
    next(error);
  }
}
);

// Get a User by ID
router.get("/:id", auth, checkRoles("ADMIN", "MANAGER"), async (req, res, next) => {
  try {
    const { id } = req.params;  
    const user = await prisma.user.findUnique({
      where: {id: parseInt(id)},
      select: {
        firstName: true,
        lastName: true,
        email: true,
        role: true
      }
    });
    if (!user) {
      return res.status(400).json({message:"User not found"})
    };
    return res.status(200).json({message:"User found", user});
  } catch (error) {
    next(error);
  }
});



// Delete a user
router.delete("/remove:id", checkRoles("ADMIN"), async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id, 10);
    if (Number.NaN(userId)) {
        return res.status(400).json({message:"Invalid user number"})
    }

    // Find if user exist
    const existingUser = await prisma.user.findUnique({
        where:{id : userId}
    });
    if (!existingUser) {
        return res.status(400).json({message:"User does not exist"})
    };

    //Delete associated profiles 
    await prisma.volunteer.deleteMany({
        where:{userId: userId}
    });

    const deletedUser = await prisma.user.delete({
        where:{id: userId}
    });
    if (!deletedUser) {
        return res.status(400).json({message:"Failed to delete user"})
    }
    return res.status(200).json({message:"User deleted successfully"}); 
    
  } catch (error) {
    next(error)
  }
}
)
 

module.exports = router;