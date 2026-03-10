const express = require("express")
const router = express.Router();
const prisma = require("../helper/prisma");
const checkRoles = require("../middleware/checkRole");
const auth = require("../middleware/auth");

// Create Project
router.post("/create", auth, checkRoles("ADMIN", "MANAGER"), async (req, res, next) => {
  try {
    const {projectName, description, startDate, endDate, status, createdBy} = req.body;
    // Define projec endDate Field
    const projectStartDate = new Date();
    const projectEndDate = new Date(projectStartDate);
    projectEndDate.setMonth(projectStartDate.getMonth() + 6); // Set endDate to 6 months after startDate
    // Create Project
    const project = await prisma.project.create({
        data:{
            projectName,
            description,
            startDate : projectStartDate,
            endDate : projectEndDate,
            status,
            createdBy: req.user.sub
        },
        include: {
            user: {
                select: {
                    firstName: true,
                    lastName: true,
                    email: true,
                    role: true
                }
            }
        }
    });
    if (!project) {
        return res.status(400).json({message:"Failed to create Project"});
    }
    return res.status(200).json({message:"Project created successfully", project});
  } catch (error) {
    next(error);
  }
});

// Update Project by ID
router.put("/update/:id", auth, checkRoles("ADMIN", "MANAGER"), async (req, res, next) => {
    try {
     const { id } = req.params;
     const {projectName, description,  status} = req.body; 

    //  check exisiting Project  
    const existingProject = await prisma.project.findFirst({
        where: {id:parseInt(id)}
    });
    if (!existingProject) {
        return res.status(400).json({message: "Project not Found"});
    }
     const updatedProject = await prisma.project.update({
        where:{id: parseInt(id)},
        data:{
        projectName,
        description,
        status, 
        },
        include: {
            user: {
                select: {
                    firstName: true,
                    lastName: true,
                    email: true,
                    role: true
                }
            }
        }
     })
     if (!updatedProject) {
        return res.status(400).json({message:"Failed to update Project"});
     }
     return res.status(200).json({message:"Project successfully Updated", updatedProject});
    } catch (error) {
        
    }
});


// Delete Project by ID
router.delete("/remove/:id", auth, checkRoles("ADMIN"), async (req, res, next) => {
  try {
    const {id} = req.params;
    // verify existing project
    const exisitingProject = await prisma.project.findFirst({
        where:{ id : parseInt(id)}
    });
    if (!exisitingProject) {
        return res.status(400).json({message:"No exisiting project found"});
    }

    // Delete Project
    const deletedProject = await prisma.project.delete({
        where:{id : parseInt(id)},
    });
    
    // Delete Project
    if (!deletedProject) {
     return res.status(400).json({message: "Failed to delete Project"})};
     return res.status(200).json({message: "Project Successfully Deleted"}) 
} catch (error) {
    next(error);
  }
});

// Fetch all projects
router.get("/all", auth, checkRoles("ADMIN", "MANAGER", "VIWER"), async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
        select:{
            id: true,
            projectName:true,
            description:true,
            startDate:true,
            endDate:true,
            status: true,
            createdBy: true, 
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
    if (!projects) {
      return res.status(400).json({message: "Failed to fetch projects"});
    }
    return res.status(200).json(projects);
  } catch (error) {
    next(error);
  }
});

// Fetch a project
router.get("/:id", auth, checkRoles("ADMIN", "MANAGER", "VIEWER"), async (req, res, next) => {
  try {
    const { id} = req.params;
    if (!id) {
        return res.status(400).json({message:"Project ID is required"});
    }

    const projectId = Number(id);

    if (isNaN(projectId)) {
        return res.status(400).json({message:"Invalid Project ID"});
    }
    // Check if Project Exist
     const existingProject = await prisma.project.findUnique({
        where:{ id : projectId},
    });
    if (!existingProject) {
        return res.status(400).json({message:"No existing project found"});
    }
    // Fetch Project
    const project = await prisma.project.findFirst({
        where:{id : parseInt(id)},
        select:{
            id: true,
            projectName:true,
            description:true,
            startDate:true,
            endDate:true,
            status: true,
            createdBy: true, 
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
    if (!project) {
        return res.status(400).json({message: "Failed to fetch project"});
    }
    return res.status(200).json({message: "Project fetched successfully", project});

  } catch (error) {
    next(error);
  }
});







module.exports = router;