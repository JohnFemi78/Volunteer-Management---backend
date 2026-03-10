const express = require("express")
const router = express.Router();
const prisma = require("../helper/prisma");
const checkRoles = require("../middleware/checkRole");
const auth = require("../middleware/auth");

// Create VolunteerProfile

router.post("/create", auth, checkRoles("ADMIN", "STAFF"), async (req, res, next) => {
  try {
    const {volunteerId, projectId, assignedDate, role, assignedBy} = req.body;
    const volunteerIdInt = Number(volunteerId);
    const projectIdInt = Number(projectId);
    // Validate input
    if (isNaN(volunteerIdInt) || isNaN(projectIdInt)) {
      return res.status(400).json({ message: "volunteerId and projectId are required." });
    }
    const volunteerExists = await prisma.volunteer.findUnique({
       where: { id: volunteerId }
    });

  if (!volunteerExists) 
    return res.status(404).json({ message: "Volunteer not found" });

    const projectExists = await prisma.project.findUnique({
      where: { id: projectId }
  });

  if (!projectExists) return res.status(404).json({ message: "Project not found" });

   
    // check if Assignment exist
    const existingAssignment = await prisma.volunteerProject.findFirst({
        where: {projectId, volunteerId}
    });
    if (existingAssignment) {
        return res.status(400).json({message: "This Volunteer is assigned to this project"});
    };

    // Create Assignment Profile
    // const assignmentDate = Date.now();
    const assignment = await prisma.volunteerProject.create({
        data:{
            volunteerId,
            projectId,
            assignedDate : new Date(),
            role,
            assignedBy: req.user.sub
        },
        include:{
          volunteer:{
            select:{
              firstName: true,
              lastName: true,
              gender: true,
              skills: true
            }   
          },
           project:{
                select:{
                    projectName: true,
                },
              
            }
        }
    });
    if (!assignment) {
        return res.status(400).json({message:"Failed to assign volunteer to a project "});
    }
    res.status(200).json({message: "Volunteer assigned to a project successfully", assignment});


  } catch (error) {
    next(error)
  }
});

// update Assignment by ID
router.put("/update/:id", auth, checkRoles("MANAGER", "ADMIN"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const {volunteerId, projectId, assignedDate, role, assignedBy} = req.body;
    const assignment = await prisma.volunteerProject.findUnique({
      where: {id: parseInt(id)}
    });
    if (!assignment) {
      return res.status(400).json({message: "Assignment not found"})
    };
    const updatedAssignment = await prisma.volunteerProject.update({
      where: {id : parseInt(id)},
      data:{
        volunteerId:volunteerId ? Number(volunteerId) : undefined,
        projectId:projectId ? Number(projectId) : undefined,
        assignedDate,
        role,
        assignedBy: req.user.sub
      }

    });

    if (!updatedAssignment) {
      return res.status(400).json({message: "Failed to update assignment"})
    }
    res.status(200).json({message: "Assignment, successfully updated", updatedAssignment})
  } catch (error) {
    next(error);
  }
});

// get All Assignments
router.get("/all", auth, checkRoles("ADMIN", "MANAGER", "VIEWER"), async (req, res, next) => {
  try {
    const assignments = await prisma.volunteerProject.findMany({
      select:{
        id:true,
        volunteerId:true,
        projectId:true,
        assignedDate:true,
        role:true,
        status:true,
        project:{
          select:{
            
            projectName:true,
            description:true,
            startDate:true,
            endDate:true
          }
        },
        volunteer:{
          select:{
            firstName:true,
            lastName:true,
            gender:true,
            skills:true
          }
        }
      },
        });
    if (!assignments) {
      return res.status(400).json({message:"Assignments not found"});
    }
    return res.status(200).json({message:"Assignments successfully fetched", assignments})
  } catch (error) {
    next(error);
  }
});

// Get an Assignment by Id
router.get("/:id", auth, checkRoles("ADMIN", "MANAGER", "VIEWER"), async (req, res, next) => {
  try {
    const {id} = req.params;
    const parsedId = Number(id);
    // Validation: If ID is the string "undefined" or not a number, STOP here
    if (!id || id === "undefined" || isNaN(parsedId)) {
      return res.status(400).json({
        message: "Invalid or missing Assignment ID"
      });
    }

    const assignment = await prisma.volunteerProject.findFirst({
      where:{
        id:parsedId,
      },
       select:{
        id:true,
        volunteerId:true,
        projectId:true,
        assignedDate:true,
        role:true,
        status:true,
        project:{
          select:{
            
            projectName:true,
            description:true,
            startDate:true,
            endDate:true
          }
        },
        volunteer:{
          select:{
            firstName:true,
            lastName:true,
            gender:true,
            skills:true
          }
        }
      },
    });
      
    
    if (!assignment) {
      return res.status(400).json({message:"Assignment not found"});
    }
    return res.status(200).json({message:"Assignment successfully fetched", assignment});
  } catch (error) {
    next(error);
  }
});

// Delete Assignment by ID
router.delete("/remove/:id", auth, checkRoles("ADMIN"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const assignment = await prisma.volunteerProject.findUnique({
      where: {id: parseInt(id)}
    });
    if (!assignment) {
      return res.status(400).json({message: "Assignment not found"})
    };
    const deletedAssignment = await prisma.volunteerProject.delete({
      where: {id: parseInt(id)}
    });
    if (!deletedAssignment) {
      return res.status(400).json({message: "Failed to delete Assignment"})
    }
    res.status(200).json({message: "Assignment, successfully deleted"})
    } catch (error) {
    next(error);
  }
});



module.exports = router;