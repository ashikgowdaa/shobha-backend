import dotenv from "dotenv";
import app from "./app.js";
import { connectDB } from "./db/index.js";

dotenv.config();

const PORT = process.env.PORT || 8005;

connectDB()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`SERVER IS LISTENING ON http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.log("MONGODB CONNECTION ERROR in index.js ", err);
  });

