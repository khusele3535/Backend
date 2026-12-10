
import { prisma } from "../db.js";

// Pagination
function getPaging(query) {
  const { page, limit } = query;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

// GET /authors
export async function getAuthors(req, res) {
  try {
    const { page, limit, skip } = getPaging(req.valid.query);
    const { q } = req.valid.query;

    const where = q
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
      return res.status(404).json({
        message: "Хуудас олдсонгүй",
      });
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
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Серверийн алдаа гарлаа",
    });
  }
}

// GET /authors/:id
export async function getAuthor(req, res) {
  const { id } = req.valid.params;

  try {
    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: true,
      },
    });

    if (!author) {
      return res.status(404).json({
        message: "Зохиолч олдсонгүй",
      });
    }

    res.json(author);
  } catch (error) {
    res.status(500).json({
      message: "Серверийн алдаа гарлаа",
    });
  }
}

// POST /authors
export async function createAuthor(req, res) {
  try {
    const author = await prisma.author.create({
      data: req.valid.body,
    });

    res.status(201).json(author);
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "И-мэйл бүртгэлтэй байна",
      });
    }

    res.status(500).json({
      message: "Зохиолч нэмэхэд алдаа гарлаа",
    });
  }
}

// PATCH /authors/:id
export async function updateAuthor(req, res) {
  const { id } = req.valid.params;

  try {
    const author = await prisma.author.update({
      where: { id },
      data: req.valid.body,
    });

    res.json(author);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Зохиолч олдсонгүй",
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "И-мэйл бүртгэлтэй байна",
      });
    }

    res.status(500).json({
      message: "Зохиолч шинэчлэхэд алдаа гарлаа",
    });
  }
}

// GET /authors/:id/books
export async function getAuthorBooks(req, res) {
  const { id } = req.valid.params;

  try {
    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: true,
      },
    });

    if (!author) {
      return res.status(404).json({
        message: "Зохиолч олдсонгүй",
      });
    }

    res.json(author.books);
  } catch (error) {
    res.status(500).json({
      message: "Номын жагсаалт авахад алдаа гарлаа",
    });
  }
}

// POST /authors/:id/books
export async function createAuthorBook(req, res) {
  const { id: authorId } = req.valid.params;

  try {
    const book = await prisma.book.create({
      data: {
        ...req.valid.body,
        authorId,
      },
    });

    res.status(201).json(book);
  } catch (error) {
    if (error.code === "P2003") {
      return res.status(400).json({
        message: "Зохиолч олдсонгүй",
        field: "authorId",
      });
    }

    res.status(500).json({
      message: "Ном нэмэхэд алдаа гарлаа",
    });
  }
}

// DELETE /authors/:id
export async function deleteAuthor(req, res) {
  const { id } = req.valid.params;

  try {
    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: true,
      },
    });

    if (!author) {
      return res.status(404).json({
        message: "Зохиолч олдсонгүй",
      });
    }

    if (author.books.length > 0) {
      return res.status(409).json({
        message: "Номтой зохиолчийг устгах боломжгүй",
      });
    }

    await prisma.author.delete({
      where: { id },
    });

    res.status(204).end();
  } catch (error) {
    res.status(500).json({
      message: "Зохиолч устгахад алдаа гарлаа",
    });
  }
}
