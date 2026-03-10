const express = require('express')
const config = require("config")
const errorHandler = require("./middleware/error");
const auth = require("./middleware/auth");
const app = express()
const port = config.get("port")
const cors = require("cors");
console.log(config.get("appName"));


// body parser middleware
app.use(express.json());

// USE AUTHENTICATION FIRST BEFORE PROTECTED ROUTES
// app.use(auth);   // <-- This ensures req.user is defined in protected routes

// import file routes
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const volunteerRoutes = require("./routes/volunteer");
const projectRoutes = require("./routes/project");
const attendanceRoutes = require("./routes/attendance");
const volunteerProjectRoutes = require("./routes/volunteerProject");
const adminRoutes = require("./routes/admin")

app.use(cors('http://localhost:5173'));

// api routes middleware
app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/volunteer", volunteerRoutes);
app.use("/project", projectRoutes);
app.use("/attendance", attendanceRoutes);
app.use("/volunteerProject", volunteerProjectRoutes);
app.use("/admin", adminRoutes);
// error handling middleware

app.use(errorHandler);

app.listen(port, () => console.log(`CV app listening on port ${port}!`))