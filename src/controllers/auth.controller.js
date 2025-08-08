import { User } from "../models/user.model.js";
import asyncHandler from "../utils/aynchhandler.js";
import { generateToken } from "../utils/genrateToken.js";

export const createUser = asyncHandler(async (req, res) => {
  // prettier-ignore
  const { name, employeeId, email, phoneNumber, role, } = req.body;
  const existingUser = await User.findOne({
    $or: [{ employeeId }, { email }, { phoneNumber }],
  });

  if (existingUser) {
    let conflicts = [];

    if (existingUser.employeeId === employeeId) conflicts.push("employeeId");
    if (existingUser.email === email) conflicts.push("email");
    if (existingUser.phoneNumber === phoneNumber) conflicts.push("phoneNumber");

    return res.status(400).json({
      message: `User already exists with the following field(s): ${conflicts.join(", ")}`,
    });
  }
  // prettier-ignore
  const userCreate = await User.create({ name, employeeId, email, phoneNumber, role });

  res.status(201).json({
    message: "User created successfully",
    User: userCreate,
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    res.status(401);
    throw new Error("Invalid credentials");
  }
  const token = generateToken(user);
  res.status(200).json({
    message: "Login successful",
    token,
    role: user.role,
  });
})

