const express = require("express")
const router = express.Router();
const prisma = require("../helper/prisma");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");

// Admin Access
router.put("/update/:id", auth, async (req, res, next) => {
 try {
    const {userId, newRole } = req.body;

    if (!userId || !newRole) {
        return res.status(400).json({message: "User ID and new role are required"})
    }
    const allowedRoles = ["STAFF", "MANAGER", "ADMIN"];
    if (!allowedRoles.includes(newRole)) {
        return res.status(400).json({message: "Invalid role specified"})
    }
    const updatedUser = await prisma.user.update({
        where: { id:req.params.id },
        data: { role: newRole },
        select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true
        }
    })
    return res.status(200).json({
        message: "Role updated Successfully", user: updatedUser
    })
 } catch (error) {
   next(error) 
 } 
});

// Get all Users
router.get("/user", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,  
        }
    })
    return res.status(200).json(users);
  } catch (error) {
    next(error);
  }
});

module.exports = router;