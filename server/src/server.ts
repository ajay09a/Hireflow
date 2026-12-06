import express from "express";
import healthRouter from "./routes/health.routes.js";
import errorHandler from "./middleware/error.middleware.js";
import "dotenv/config";
import connectDB from "./config/database.js";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js"
import jobRouter from "./routes/job.routes.js";
import applicationRouter from "./routes/application.routes.js";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import AppError from "./utils/AppError.js";
import cookieParser from "cookie-parser";


const app = express();
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

app.use("/api", apiLimiter);

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

app.use("/api/auth", authRouter);

app.use("/api/users", userRouter);

app.use("/api/jobs", jobRouter);

app.use("/api/applications", applicationRouter);

const PORT = process.env.PORT;

app.get("/", (req, res) => {
  res.send("Welcome to HireFlow API!");
});

app.use("/health", healthRouter);

app.use((req, res, next) => {
  next(new AppError("Route not found", 404));
});

app.use(errorHandler);

const startServer = async()=>{
    await connectDB();
    app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    });
}

startServer();