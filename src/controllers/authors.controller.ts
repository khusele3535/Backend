
import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../db.js";

import type {
  CreateAuthor,
  UpdateAuthor,
  CreateAuthorBook,
  AuthorListQuery,
} from "../schemas/author.js";

import type { IdParams } from "../schemas/book.js";

// Pagination
function getPaging(query: AuthorListQuery) {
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
  try {
    const query = req.valid?.query as AuthorListQuery;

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

    const pages = Math.ceil(total / limit);

    if (total > 0 && page > pages) {
      res.status(404).json({
        message: "Хуудас олдсонгүй",
      });
      return;
    }

    res.json({
      data: authors,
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
    console.error(error);

    res.status(500).json({
      message: "Серверийн алдаа гарлаа",
    });
  }
}

// GET /authors/:id
export async function getAuthor(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.valid?.params as IdParams;

    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: true,
      },
    });

    if (!author) {
      res.status(404).json({
        message: "Зохиолч олдсонгүй",
      });
      return;
    }

    res.json(author);
  } catch (error: unknown) {
    res.status(500).json({
      message: "Серверийн алдаа гарлаа",
    });
  }
}

// POST /authors
export async function createAuthor(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const body = req.valid?.body as CreateAuthor;

    const author = await prisma.author.create({
      data: body,
    });

    res.status(201).json(author);
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        message: "И-мэйл бүртгэлтэй байна",
      });
      return;
    }

    res.status(500).json({
      message: "Зохиолч нэмэхэд алдаа гарлаа",
    });
  }
}

// PATCH /authors/:id
export async function updateAuthor(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.valid?.params as IdParams;
    const body = req.valid?.body as UpdateAuthor;

    const author = await prisma.author.update({
      where: { id },
      data: body,
    });

    res.json(author);
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError
    ) {
      if (error.code === "P2025") {
        res.status(404).json({
          message: "Зохиолч олдсонгүй",
        });
        return;
      }

      if (error.code === "P2002") {
        res.status(409).json({
          message: "И-мэйл бүртгэлтэй байна",
        });
        return;
      }
    }

    res.status(500).json({
      message: "Зохиолч шинэчлэхэд алдаа гарлаа",
    });
  }
}

// GET /authors/:id/books
export async function getAuthorBooks(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.valid?.params as IdParams;

    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: true,
      },
    });

    if (!author) {
      res.status(404).json({
        message: "Зохиолч олдсонгүй",
      });
      return;
    }

    res.json(author.books);
  } catch (error: unknown) {
    res.status(500).json({
      message: "Номын жагсаалт авахад алдаа гарлаа",
    });
  }
}

// POST /authors/:id/books
export async function createAuthorBook(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id: authorId } = req.valid?.params as IdParams;
    const body = req.valid?.body as CreateAuthorBook;

    const book = await prisma.book.create({
      data: {
        ...body,
        authorId,
      },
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

// DELETE /authors/:id
export async function deleteAuthor(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.valid?.params as IdParams;

    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: true,
      },
    });

    if (!author) {
      res.status(404).json({
        message: "Зохиолч олдсонгүй",
      });
      return;
    }

    if (author.books.length > 0) {
      res.status(409).json({
        message: "Номтой зохиолчийг устгах боломжгүй",
      });
      return;
    }

    await prisma.author.delete({
      where: { id },
    });

    res.status(204).end();
  } catch (error: unknown) {
    res.status(500).json({
      message: "Зохиолч устгахад алдаа гарлаа",
    });
  }
}
