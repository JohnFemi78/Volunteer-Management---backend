const express = require("express")
const router = express.Router();
const prisma = require("../helper/prisma");
const checkRoles = require("../middleware/checkRole");
const auth = require("../middleware/auth");

// Create Attendance
router.post("/create", auth, checkRoles("ADMIN", "MANAGER"), async (req, res, next) => {
  try {
    const {projectId, volunteerId, date, attendanceStatus, recordedBy} = req.body;
     // Validate input
    if (!projectId || !volunteerId) {
      return res.status(400).json({ message: "projectId and volunteerId are required." });
    }

    // Use provided date or default to current date
    const attendanceDate = date ? new Date(date) : new Date();

    // Create Attendance
    const attendance = await prisma.attendance.create({
        data:{
            projectId: Number(projectId),
            volunteerId : Number(volunteerId),
            date : attendanceDate,
            status : "PRESENT",
            recordedBy: req.user.sub
        },
        include: {
          Volunteer:{
            select:{
              firstName:true,
              lastName: true
            }
          },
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
    if (!attendance) {
        return res.status(400).json({message:"Failed to create attendance"});
    }
    return res.status(200).json({message:"Attendance created successfully", attendance});
  } catch (error) {
    next(error);
  }
});

// Update Attendance by ID
// router.put("/update/:id", auth, checkRoles("ADMIN", "MANAGER"), async (req, res, next) => {
//     try {
//      const { id } = req.params;
//      const {status} = req.body; 

//     //  check exisiting Project  
//     const existingAttendance = await prisma.project.findFirst({
//         where: {id:parseInt(id)}
//     });
//     if (!existingProject) {
//         return res.status(400).json({message: "Project not Found"});
//     }
//      const updatedProject = await prisma.project.update({
//         where:{id: parseInt(id)},
//         data:{
//         projectName,
//         description,
//         status, 
//         },
//         include: {
//             user: {
//                 select: {
//                     firstName: true,
//                     lastName: true,
//                     email: true,
//                     role: true
//                 }
//             }
//         }
//      })
//      if (!updatedProject) {
//         return res.status(400).json({message:"Failed to update Project"});
//      }
//      return res.status(200).json({message:"Project successfully Updated", updatedProject});
//     } catch (error) {
        
//     }
// });


// Delete Attendance by ID
router.delete("/remove/:id", auth, checkRoles("ADMIN"), async (req, res, next) => {
  try {
    const {id} = req.params;
    // verify existing attendance
    const exisitingAttendance = await prisma.attendance.findFirst({
        where:{ id : parseInt(id)}
    });
    if (!exisitingAttendance) {
        return res.status(400).json({message:"No attendance found"});
    }

    // Delete Attendance
    const deletedAttendance = await prisma.attendance.delete({
        where:{id : parseInt(id)},
    });
    
    // Delete Attendance
    if (!deletedAttendance) {
     return res.status(400).json({message: "Failed to delete Attendance"})};
     return res.status(200).json({message: "Attendance Successfully Deleted"}) 
} catch (error) {
    next(error);
  }
});

// Fetch Attendance by Id
router.get("/fetch/:id", auth, checkRoles("ADMIN", "MANAGER", "VIEWER"), async (req, res, next) => {
  try {
    const  id = Number(req.params.id);
    if (Number.isNaN(id)) {
        return res.status(400).json({message: "Invalid attendance ID"});
    }
    // Fetch Attendance
    const attendance = await prisma.attendance.findFirst({
        where:{id : parseInt(id)},
        select:{
            id: true,  
            projectId:true,
            volunteerId:true,
            date:true,
            status: true,
            recordedBy:true
        }
    });
    if (!attendance) {
        return res.status(400).json({message: "Failed to fetch attendance"});
    }
    return res.status(200).json({message: "Attendance fetched successfully", attendance})

  } catch (error) {
    next(error);
  }
});

// Fetch all attendance
router.get("/all", auth, checkRoles("ADMIN", "MANAGER", "VIWER"), async (req, res, next) => {
  try {
   const attendance = await prisma.attendance.findMany({
  select: {
    id: true,
    date: true,
    status: true,

    volunteer: {
      select: {
        firstName: true,
        lastName: true,
      },
    },

    project: {
      select: {
        projectName: true,
      },
    },
  },
});

    return res.status(200).json({message: "Attendance fetched successfully", attendance});
  } catch (error) {
    next(error);
  }
});





module.exports = router;