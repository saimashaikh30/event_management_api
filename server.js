const express=require('express');
const cors=require('cors');
const dotenv=require('dotenv');

const connectDb=require("./config/db");

const authRoutes=require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const userRoutes=require("./routes/userRoutes");


dotenv.config();
connectDb();

const app=express();

app.use(cors());
app.use(express.json());

app.get("/",(req,res)=>{
    res.json({"message":"Server is running"});
});

app.use("/api/auth",authRoutes);
app.use("/api/events",eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/users",userRoutes);

const PORT=process.env.PORT || 5000

app.listen(PORT,()=>{
    console.log(`Server is running on port:${PORT}`)
});