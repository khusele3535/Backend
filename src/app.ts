
import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";

// Routers
import booksRouter from "./routes/books.router.js";
import usersRouter from "./routes/users.router.js";
import authorsRouter from "./routes/authors.router.js";
import reviewsRouter from "./routes/reviews.router.js";
import authRouter from "./routes/auth.router.js";

// Middlewares
import { logger } from "./middlewares/logger.js";
import {
  notFound,
  errorHandler,
} from "./middlewares/error.js";

// Seminar 11 - Swagger
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import fs from "node:fs";

// Express application
const app = express();

const PORT: number = Number(process.env.PORT ?? 3000);

// Global middlewares
app.use(logger);
app.use(express.json());

// Seminar 11 - Swagger
const spec = YAML.parse(
  fs.readFileSync("./openapi.yaml", "utf8")
);

app.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(spec)
);

// API routes
app.use("/books", booksRouter);
app.use("/users", usersRouter);
app.use("/authors", authorsRouter);
app.use("/auth", authRouter);

// Seminar 12 - Review validation
app.use("/reviews", reviewsRouter);

// Root endpoint
app.get("/", (req: Request, res: Response): void => {
  res.json({
    message: "hello universe.",
  });
});

// Error middlewares
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(
    `Сервер http://localhost:${PORT} дээр аслаа.`
  );
});
