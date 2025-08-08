import mongoose, { connect } from "mongoose";


export const connectDB = async () => {
  try {
    const connectionDB = await mongoose.connect(
      `${process.env.MONGO_URI}/${process.env.DB_NAME}?retryWrites=true&w=majority`
    );
    console.log(`Mongo Connected host ${connectionDB.connection.host}, ${connectionDB.connection.port},${connectionDB.connection.name},${connectionDB.connection.readyState} Successfully`);
  } catch (err) {
    console.log(`MONGODB CONNECTION ERROR`,err); 
    process.exit(1);
  }
};