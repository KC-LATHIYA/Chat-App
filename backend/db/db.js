import mongoose from "mongoose";

const connectDB = async () => {
    try {
        mongoose.connect(process.env.MONGODB_URL)
            .then(() => {
                console.log("Database Connected Successfully");
            })
    } catch (error) {
        console.log("Database Not Connected!");
        process.exit(1);
    }
}

export default connectDB;