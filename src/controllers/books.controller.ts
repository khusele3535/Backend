import { getValid } from "../utils/valid.js";
import { toPage } from "../utils/page.js";
import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { notFound, badRequest } from "../errors.js";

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
  const query = getValid<ListQuery>(req, "query");

  if (
    query.minPrice !== undefined &&
    query.maxPrice !== undefined &&
    query.minPrice > query.maxPrice
  ) {
    throw badRequest(
      "minPrice нь maxPrice-аас их байж болохгүй",
      "minPrice"
    );
  }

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

  const result = toPage(books, total, page, limit);

  // — Хуудас хэтэрсэн эсэх
  if (total > 0 && page > result.meta.pages) {
    throw notFound("Хуудас");
  }

  res.json(result);
}

// GET /books/:id
export async function getBook(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");

  const book = await prisma.book.findUnique({
    where: { id },
    include: {
      author: true,
    },
  });

  if (!book) {
    throw notFound("Ном");
  }

  res.json(book);
}

// POST /books
export async function createBook(
  req: Request,
  res: Response
): Promise<void> {
  const body = getValid<CreateBook>(req);

  const book = await prisma.book.create({
    data: body,
  });

  res.status(201).json(book);
}

// PATCH /books/:id
export async function updateBook(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");
  const body = getValid<UpdateBook>(req);

  const book = await prisma.book.update({
    where: { id },
    data: body,
  });

  res.json(book);
}

// DELETE /books/:id
export async function deleteBook(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");

  await prisma.book.delete({
    where: { id },
  });

  res.status(204).end();
}