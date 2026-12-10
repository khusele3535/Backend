
import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../db.js";

import type {
  CreateBook,
  UpdateBook,
  ListQuery,
  IdParams,
} from "../schemas/book.js";

// — Шүүлтүүр
function buildWhere(query: ListQuery): Prisma.BookWhereInput {
  const where: Prisma.BookWhereInput = {};

  if (query.authorId !== undefined) {
    where.authorId = query.authorId;
  }

  if (query.available !== undefined) {
    where.isAvailable = query.available === "true";
  }

  if (query.q) {
    where.title = {
      contains: query.q,
      mode: "insensitive",
    };
  }

  if (query.author) {
    where.author = {
      name: {
        contains: query.author,
        mode: "insensitive",
      },
    };
  }

  const price: Prisma.IntFilter = {};

  if (query.minPrice !== undefined) {
    price.gte = query.minPrice;
  }

  if (query.maxPrice !== undefined) {
    price.lte = query.maxPrice;
  }

  if (Object.keys(price).length > 0) {
    where.price = price;
  }

  if (query.ids) {
    where.id = {
      in: query.ids.split(",").map(Number),
    };
  }

  return where;
}

// — Эрэмбэлэлт
function buildOrderBy(
  query: ListQuery
): Prisma.BookOrderByWithRelationInput {
  const rawSort = query.sort;
  const isDesc = rawSort.startsWith("-");

  const field = isDesc
    ? rawSort.slice(1)
    : rawSort;

  const order: Prisma.SortOrder = isDesc
    ? "desc"
    : query.order;

  switch (field) {
    case "title":
      return { title: order };

    case "price":
      return { price: order };

    case "createdAt":
      return { createdAt: order };

    default:
      return { createdAt: order };
  }
}

// — Pagination
function getPaging(query: ListQuery) {
  const { page, limit } = query;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

// GET /books
export async function getBooks(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const query = req.valid?.query as ListQuery;

    const { page, limit, skip } = getPaging(query);

    const where = buildWhere(query);
    const orderBy = buildOrderBy(query);

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        orderBy: [
          orderBy,
          { id: "asc" },
        ],
        skip,
        take: limit,
        include: {
          author: true,
        },
      }),

      prisma.book.count({
        where,
      }),
    ]);

    const pages = Math.ceil(total / limit);

    // — Хуудас хэтэрсэн эсэх
    if (total > 0 && page > pages) {
      res.status(404).json({
        message: "Хуудас олдсонгүй",
      });
      return;
    }

    // — Data + Meta
    res.json({
      data: books,
      meta: {
        page,
        limit,
        total,
        pages,
        hasNext: page < pages,
        hasPrev: page > 1,
      },
    });
  } catch (error: unknown) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number"
        ? error.status
        : 500;

    const message =
      error instanceof Error
        ? error.message || "Серверийн алдаа гарлаа"
        : "Серверийн алдаа гарлаа";

    res.status(status).json({
      message,
    });
  }
}

// GET /books/:id
export async function getBook(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.valid?.params as IdParams;

    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        author: true,
      },
    });

    if (!book) {
      res.status(404).json({
        message: "Ном олдсонгүй",
      });
      return;
    }

    res.json(book);
  } catch (error: unknown) {
    res.status(500).json({
      message: "Серверийн алдаа гарлаа",
    });
  }
}

// POST /books
export async function createBook(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const body = req.valid?.body as CreateBook;

    const book = await prisma.book.create({
      data: body,
    });

    res.status(201).json(book);
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      res.status(400).json({
        message: "Зохиолч олдсонгүй",
        field: "authorId",
      });
      return;
    }

    res.status(500).json({
      message: "Ном нэмэхэд алдаа гарлаа",
    });
  }
}

// PATCH /books/:id
export async function updateBook(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.valid?.params as IdParams;
    const body = req.valid?.body as UpdateBook;

    const found = await prisma.book.findUnique({
      where: { id },
    });

    if (!found) {
      res.status(404).json({
        message: "Ном олдсонгүй",
      });
      return;
    }

    const book = await prisma.book.update({
      where: { id },
      data: body,
    });

    res.json(book);
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError
    ) {
      if (error.code === "P2025") {
        res.status(404).json({
          message: "Ном олдсонгүй",
        });
        return;
      }

      if (error.code === "P2003") {
        res.status(400).json({
          message: "Зохиолч олдсонгүй",
          field: "authorId",
        });
        return;
      }
    }

    res.status(500).json({
      message: "Ном шинэчлэхэд алдаа гарлаа",
    });
  }
}

// DELETE /books/:id
export async function deleteBook(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.valid?.params as IdParams;

    await prisma.book.delete({
      where: { id },
    });

    res.status(204).end();
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json({
        message: "Ном олдсонгүй",
      });
      return;
    }

    res.status(500).json({
      message: "Ном устгахад алдаа гарлаа",
    });
  }
}
