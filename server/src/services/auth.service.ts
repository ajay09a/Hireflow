import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import generateToken from "../utils/token.utils.js";
import RefreshToken from "../models/refreshToken.model.js";

import {
  generateRefreshToken,
  hashRefreshToken,
} from "../utils/refreshToken.utils.js";

const hashPassword = async(password:string): Promise<string> =>{
    const saltRound = 12;

    const hashedPassword = await bcrypt.hash(password, saltRound);

    return hashedPassword;
}

const comparePassword = async(
    password: string,
    hashedPassword: string,
): Promise<boolean> =>{
    return bcrypt.compare(password, hashedPassword);
}

interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export const registerService = async (data: RegisterInput) => {
    const existingUser = await User.findOne({email:data.email});

    if(existingUser){
        throw new AppError("Email is already registered", 409);
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await User.create({
        ...data,
        password: hashedPassword,
        role: "candidate",
    })

    return user;
}

export const loginService = async (data: LoginInput) => {
  const user = await User.findOne({
    email: data.email.toLowerCase(),
  }).select("+password");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await comparePassword(
    data.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken({
    userId: user._id.toString(),
    role: user.role,
    });
  
  const refreshToken = generateRefreshToken();

  const tokenHash = hashRefreshToken(refreshToken);

  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  await RefreshToken.create({
    user: user._id,
    tokenHash,
    expiresAt,
  });

  return { user, token, refreshToken };
};

export const refreshTokenService = async (
  refreshToken: string
) => {
  const tokenHash = hashRefreshToken(refreshToken);

  const session = await RefreshToken.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    throw new AppError("Invalid or expired session", 401);
  }

  const user = await User.findById(session.user);

  if (!user) {
    throw new AppError("User not found", 401);
  }

  const token = generateToken({
    userId: user._id.toString(),
    role: user.role,
  });

  const newRefreshToken = generateRefreshToken();

  const updatedSession = await RefreshToken.findOneAndUpdate(
    {
      _id: session._id,
      tokenHash,
      expiresAt: { $gt: new Date() },
    },
    {
      tokenHash: hashRefreshToken(newRefreshToken),
    },
    { returnDocument: "after" }
  );

  if (!updatedSession) {
    throw new AppError("Invalid session", 401);
  }

  return {
    user,
    token,
    refreshToken: newRefreshToken,
    expiresAt: updatedSession.expiresAt,
  };
};


export const logoutService = async (
  refreshToken: string
): Promise<void> => {
  const tokenHash = hashRefreshToken(refreshToken);

  await RefreshToken.deleteOne({ tokenHash });
};

export {hashPassword, comparePassword};