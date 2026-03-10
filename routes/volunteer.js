const express = require("express")
const router = express.Router();
const prisma = require("../helper/prisma");
const checkRoles = require("../middleware/checkRole");
const auth = require("../middleware/auth");

// Create Volunteer Profile


router.post("/create",auth, checkRoles("ADMIN", "STAFF"), async (req, res, next) => {
  try {
    const {id, firstName, lastName, phone, gender, image, state, lga, skills} = req.body;
    // check if volunteer exist
    const exisitingVolunteer = await prisma.volunteer.findUnique({
        where: {phone}
    });
    if (exisitingVolunteer) {
        return res.status(400).json({message: "Volunteer alreaady exists"});
    };

    

    // Create Volunteer Profile

    const newVolunteer = await prisma.volunteer.create({   
        data:{
          id,
            firstName,
            lastName,
            phone,
            gender,
            image,
            state,
            lga,
            skills,
            createdBy: req.user.sub
        },
        include:{
          user:{
            select:{
              firstName: true,
              lastName: true,
              email: true,
              role: true
            }
          }
        }
    });
    if (!newVolunteer) {
        return res.status(400).json({message:"Failed to create Volunteer"});
    }
    res.status(200).json({message: "Volunteer Profile created successfully", newVolunteer});


  } catch (error) {
    next(error)
  }
});

// update Volunteer Profile by ID
router.put("/update/:id", auth, checkRoles("MANAGER", "ADMIN"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const {firstName, lastName, phone, gender, image, state, lga, skills} = req.body;
    const updatedVolunteer = await prisma.volunteer.update({
      where: {id : parseInt(id)},
      data:{
      firstName,
      lastName,
      phone,
      gender,
      state,
      lga,
      image,
      skills,
      updatedBy:req.body.sub
      },
       include:{
          user:{
            select:{
              firstName: true,
              lastName: true,
              email: true,
              role: true
            }
          }
        }

    });

    if (!updatedVolunteer) {
      return res.status(400).json({message: "Failed to update volunteer Profile"})
    }
    res.status(200).json({message: "Profile, successfully updated", updatedVolunteer})
  } catch (error) {
    next(error);
  }
}
)

// Delete Volunteer Profile by ID
router.delete("/remove/:id", auth, checkRoles("ADMIN"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const volunteer = await prisma.volunteer.findUnique({
      where: {id: parseInt(id)}
    });
    if (!volunteer) {
      return res.status(400).json({message: "Volunteer Profile not found"})
    };
    const deletedVolunteer = await prisma.volunteer.delete({
      where: {id: parseInt(id)}
    });
    if (!deletedVolunteer) {
      return res.status(400).json({message: "Failed to delete volunteer Profile"})
    }
    res.status(200).json({message: "Profile, successfully deleted"})
    } catch (error) {
    next(error);
  }
});

// Get a Volunteer by ID
router.get("/fetch/:id", auth, checkRoles("STAFF", "MANAGER", "ADMIN"), async (req, res, next) => {
  try {
    const { id } = req.params;  
    const volunteer = await prisma.volunteer.findUnique({
      where: {id: parseInt(id)}
    });
    if (!volunteer) {
      return res.status(400).json({message: "Volunteer Profile not found"})
    };
    res.status(200).json({message: "Volunteer Profile found", volunteer})
  } catch (error) {
    next(error);
  }
}); 

// Get all Volunteers
router.get("/all", auth, checkRoles("STAFF", "MANAGER", "ADMIN"), async (req, res, next) => {
  try {      
    const volunteers = await prisma.volunteer.findMany({
    });
    if (!volunteers) {
      return res.status(400).json({message: "Volunteer Profiles not found"})
    };
    res.status(200).json({message: "Volunteer Profiles found", volunteers})
  } catch (error) {
    next(error);
  }
});



module.exports = router;