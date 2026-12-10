
import "dotenv/config";
import express from "express";
import booksRouter from "./routes/books.router.js";
import usersRouter from "./routes/users.router.js";
import authorsRouter from "./routes/authors.router.js";
import reviewsRouter from "./routes/reviews.router.js";

// Seminar 11
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import fs from "node:fs";

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());

// Seminar 11 - Swagger
const spec = YAML.parse(
  fs.readFileSync("./openapi.yaml", "utf8")
);

app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));

app.use("/books", booksRouter);
app.use("/users", usersRouter);
app.use("/authors", authorsRouter);

// Seminar 12 - Review validation
app.use("/reviews", reviewsRouter);

app.get("/", (req, res) => {
  res.json({
    message: "UFE Tech BED411 - Week 5 API ажиллаж байна.",
  });
});

app.listen(PORT, () => {
  console.log(`Сервер http://localhost:${PORT} дээр аслаа.`);
});
