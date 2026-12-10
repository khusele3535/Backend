
import { prisma } from "../db.js";

//— Шүүлтүүр
function buildWhere(query) {
  const where = {};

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

  const price = {};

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

//— Эрэмбэлэлт
function buildOrderBy(query) {
  const rawSort = query.sort;
  const isDesc = rawSort.startsWith("-");
  const field = isDesc ? rawSort.slice(1) : rawSort;

  const order = isDesc
    ? "desc"
    : query.order;

  return { [field]: order };
}

//— Pagination
function getPaging(query) {
  const { page, limit } = query;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

// GET /books
export async function getBooks(req, res) {
  try {
    const { page, limit, skip } = getPaging(req.valid.query);

    const where = buildWhere(req.valid.query);
    const orderBy = buildOrderBy(req.valid.query);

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

    //— Хуудас хэтэрсэн эсэх
    if (total > 0 && page > pages) {
      return res.status(404).json({
        message: "Хуудас олдсонгүй",
      });
    }

    //— Data + Meta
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
  } catch (error) {
    res.status(error.status || 500).json({
      message:
        error.message || "Серверийн алдаа гарлаа",
    });
  }
}

// GET /books/:id
export async function getBook(req, res) {
  const { id } = req.valid.params;

  try {
    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        author: true,
      },
    });

    if (!book) {
      return res.status(404).json({
        message: "Ном олдсонгүй",
      });
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({
      message: "Серверийн алдаа гарлаа",
    });
  }
}

// POST /books
export async function createBook(req, res) {
  try {
    const book = await prisma.book.create({
      data: req.valid.body,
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

// PATCH /books/:id
export async function updateBook(req, res) {
  const { id } = req.valid.params;

  try {
    const book = await prisma.book.update({
      where: { id },
      data: req.valid.body,
    });

    res.json(book);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Ном олдсонгүй",
      });
    }

    if (error.code === "P2003") {
      return res.status(400).json({
        message: "Зохиолч олдсонгүй",
        field: "authorId",
      });
    }

    res.status(500).json({
      message: "Ном шинэчлэхэд алдаа гарлаа",
    });
  }
}

// DELETE /books/:id
export async function deleteBook(req, res) {
  const { id } = req.valid.params;

  try {
    await prisma.book.delete({
      where: { id },
    });

    res.status(204).end();
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Ном олдсонгүй",
      });
    }

    res.status(500).json({
      message: "Ном устгахад алдаа гарлаа",
    });
  }
}
