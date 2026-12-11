import { getValid } from "../utils/valid.js";
import { toPage } from "../utils/page.js";
import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { notFound, conflict } from "../errors.js";

import type {
  CreateAuthor,
  UpdateAuthor,
  CreateAuthorBook,
  AuthorListQuery,
  AuthorBooksQuery,
} from "../schemas/author.js";

import type { IdParams } from "../schemas/book.js";

// Pagination
function getPaging(
  query: AuthorListQuery | AuthorBooksQuery
) {
  const { page, limit } = query;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

// GET /authors
export async function getAuthors(
  req: Request,
  res: Response
): Promise<void> {
  const query = getValid<AuthorListQuery>(req, "query");

  const { page, limit, skip } = getPaging(query);
  const { q } = query;

  const where: Prisma.AuthorWhereInput = q
    ? {
        name: {
          contains: q,
          mode: "insensitive",
        },
      }
    : {};

  const [authors, total] = await Promise.all([
    prisma.author.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        id: "asc",
      },
      include: {
        _count: {
          select: {
            books: true,
          },
        },
      },
    }),

    prisma.author.count({
      where,
    }),
  ]);

  const result = toPage(authors, total, page, limit);

  if (total > 0 && page > result.meta.pages) {
    throw notFound("Хуудас");
  }

  res.json(result);
}

// GET /authors/:id
export async function getAuthor(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");

  const author = await prisma.author.findUnique({
    where: { id },
    include: {
      books: true,
    },
  });

  if (!author) {
    throw notFound("Зохиолч");
  }

  res.json(author);
}

// POST /authors
export async function createAuthor(
  req: Request,
  res: Response
): Promise<void> {
  const body = getValid<CreateAuthor>(req);

  const author = await prisma.author.create({
    data: body,
  });

  res.status(201).json(author);
}

// PATCH /authors/:id
export async function updateAuthor(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");
  const body = getValid<UpdateAuthor>(req);

  const author = await prisma.author.update({
    where: { id },
    data: body,
  });

  res.json(author);
}

// GET /authors/:id/books
export async function getAuthorBooks(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");

  const query = getValid<AuthorBooksQuery>(req, "query");

  const { page, limit, skip } = getPaging(query);

  const author = await prisma.author.findUnique({
    where: { id },
    select: {
      id: true,
    },
  });

  if (!author) {
    throw notFound("Зохиолч");
  }

  const where: Prisma.BookWhereInput = {
    authorId: id,
  };

  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        id: "asc",
      },
    }),

    prisma.book.count({
      where,
    }),
  ]);

  const result = toPage(books, total, page, limit);

  if (total > 0 && page > result.meta.pages) {
    throw notFound("Хуудас");
  }

  res.json(result);
}

// POST /authors/:id/books
export async function createAuthorBook(
  req: Request,
  res: Response
): Promise<void> {
  const { id: authorId } = getValid<IdParams>(req, "params");
  const body = getValid<CreateAuthorBook>(req);

  const book = await prisma.book.create({
    data: {
      ...body,
      authorId,
    },
  });

  res.status(201).json(book);
}

// DELETE /authors/:id
export async function deleteAuthor(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");

  const count = await prisma.book.count({
    where: {
      authorId: id,
    },
  });

  if (count > 0) {
    throw conflict(
      "Номтой зохиолчийг устгах боломжгүй"
    );
  }

  await prisma.author.delete({
    where: { id },
  });

  res.status(204).end();
}