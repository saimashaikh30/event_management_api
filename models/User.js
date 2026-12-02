const mongoose=require('mongoose');
const UserSchema=new mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is required"],
        trim:true,
        minlength:[2,"Name  must be atleast 2 characters long"]
    },
      email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password must be at least 6 characters long"],
            select: false
        },

        role: {
            type: String,
            enum: ["attendee", "organizer", "admin"],
            default: "attendee"
        }
    },
    {
        timestamps: true
    }
);
module.exports=mongoose.model("User",UserSchema);