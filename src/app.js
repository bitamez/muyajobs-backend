
import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import { corsMiddleware } from "./config/cors.js";
import router from "./routes/index.js";

import { errorHandler } from "./middlewares/errorHandler.js";
import { notFound } from "./middlewares/notFound.js";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());

app.use(corsMiddleware);

app.use(express.json({
  limit: "1mb"
}));

// Cookies must be parsed before authentication and CSRF middleware.
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Muya Jobs API is running."
  });
});

app.use("/api", router);

app.use(notFound);

app.use(errorHandler);

export default app;
