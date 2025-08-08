import { Router } from "express";
import { createUser, loginUser } from "../controllers/auth.controller.js";
import validate from "../middleware/validaton.middlware.js";
import { userSchema } from "../validators/user.schema.js";

const userRouter = Router();

userRouter.route("/user").post(validate(userSchema), createUser);
userRouter.route("/user-login").post(loginUser);


export default userRouter;
