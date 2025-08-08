import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import userRouter from "./routes/user.routes.js";
import visitorRouter from "./routes/visitor.routes.js";
import { createUser } from "./controllers/auth.controller.js";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors({
  origin: ["http://localhost:5174","http://localhost:5173"],
  credentials: true,
}));

app.use(express.json());

app.use("/api/", userRouter);
app.use("/api/", visitorRouter);



// const buildPath = path.join(__dirname, "../frontend/dist");
// app.use(express.static(buildPath));

// app.get(/^\/(?!api|assets|.*\..*$).*/, (req, res) => {
//   res.sendFile(path.join(buildPath, "index.html"));
// });

app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Server Error",
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
});

export default app;
