import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import generateToken from "../utils/token.utils.js";
import RefreshToken from "../models/refreshToken.model.js";

import {
  generateRefreshToken,
  hashRefreshToken,
  rotateRefreshToken
} from "../utils/refreshToken.utils.js";

const ROTATION_GRACE_MS = 10_000;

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
  const now = new Date();

  const session = await RefreshToken.findOne({
    expiresAt: { $gt: now },
    $or: [
      { tokenHash },
      {
        previousTokenHash: tokenHash,
        rotationGraceUntil: { $gt: now },
      },
    ],
  });

  if (!session) {
    throw new AppError("Invalid or expired session", 401);
  }

  const user = await User.findById(session.user);

  if (!user) {
    throw new AppError("User not found", 401);
  }

  let newRefreshToken = refreshToken;

  if (session.tokenHash !== tokenHash) {
    newRefreshToken = rotateRefreshToken(refreshToken);

    if (hashRefreshToken(newRefreshToken) !== session.tokenHash) {
      throw new AppError("Invalid session", 401);
    }
  } else if (
    !session.rotationGraceUntil ||
    session.rotationGraceUntil.getTime() <= Date.now()
  ) {
    newRefreshToken = rotateRefreshToken(refreshToken);

    const updatedSession = await RefreshToken.findOneAndUpdate(
      {
        _id: session._id,
        tokenHash,
        expiresAt: { $gt: new Date() },
      },
      {
        tokenHash: hashRefreshToken(newRefreshToken),
        previousTokenHash: tokenHash,
        rotationGraceUntil: new Date(
          Date.now() + ROTATION_GRACE_MS
        ),
      },
      { returnDocument: "after" }
    );

    if (!updatedSession) {
      const recoveredSession = await RefreshToken.findOne({
        _id: session._id,
        tokenHash: hashRefreshToken(newRefreshToken),
        previousTokenHash: tokenHash,
        rotationGraceUntil: { $gt: new Date() },
        expiresAt: { $gt: new Date() },
      });

      if (!recoveredSession) {
        throw new AppError("Invalid session", 401);
      }
    }
  }

  const token = generateToken({
    userId: user._id.toString(),
    role: user.role,
  });

  return {
    user,
    token,
    refreshToken: newRefreshToken,
    expiresAt: session.expiresAt,
  };
};

export const logoutService = async (
  refreshToken: string
): Promise<void> => {
  const tokenHash = hashRefreshToken(refreshToken);

  await RefreshToken.deleteOne({
    $or: [
      { tokenHash },
      {
        previousTokenHash: tokenHash,
        rotationGraceUntil: { $gt: new Date() },
      },
    ],
  });
};

export {hashPassword, comparePassword};