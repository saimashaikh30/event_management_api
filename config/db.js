const mongoose=require('mongoose')

const connectDB=async ()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDb Connected successfully");
    }
    catch(error){
        console.log("Issue connecting MongoDb");
        process.exit();

    }
};
module.exports=connectDB;