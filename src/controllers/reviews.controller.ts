import type { Request, Response } from "express";
import { prisma } from "../db.js";
import { getValid } from "../utils/valid.js";

import {
  notFound,
  unauthorized,
  forbidden
} from "../errors.js";

import type {
  CreateReview,
  CreateBookReview,
  UpdateBookReview
} from "../schemas/review.js";

import type { IdParams } from "../schemas/book.js";

// Lab 14 - Review validation
export function validateReview(
  req: Request,
  res: Response
): void {
  const body = getValid<CreateReview>(req);

  res.status(200).json({
    message: "Review validation амжилттай",
    data: body
  });
}

// GET /reviews
export async function getReviews(
  req: Request,
  res: Response
): Promise<void> {
  const reviews = await prisma.review.findMany({
    orderBy: {
      createdAt: "desc"
    }
  });

  res.json(reviews);
}

// GET /reviews/:id
export async function getReview(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");

  const review = await prisma.review.findUnique({
    where: { id }
  });

  if (!review) {
    throw notFound("Review");
  }

  res.json(review);
}

// POST /reviews
export async function createReview(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    throw unauthorized();
  }

  const body = getValid<CreateBookReview>(req);

  const book = await prisma.book.findUnique({
    where: {
      id: body.bookId
    },
    select: {
      id: true
    }
  });

  if (!book) {
    throw notFound("Ном");
  }

  const review = await prisma.review.create({
    data: {
      rating: body.rating,
      comment: body.comment,
      bookId: body.bookId,
      userId: req.user.id
    }
  });

  res.status(201).json(review);
}

// PATCH /reviews/:id
export async function updateReview(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    throw unauthorized();
  }

  const { id } = getValid<IdParams>(req, "params");

  const body = getValid<UpdateBookReview>(req);

  const review = await prisma.review.findUnique({
    where: { id }
  });

  if (!review) {
    throw notFound("Review");
  }

  // Зөвхөн өөрийн Review-г засна
  if (review.userId !== req.user.id) {
    throw forbidden(
      "Бусдын сэтгэгдлийг засах эрхгүй"
    );
  }

  const updatedReview = await prisma.review.update({
    where: { id },
    data: body
  });

  res.json(updatedReview);
}

// DELETE /reviews/:id
export async function deleteReview(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");

  await prisma.review.delete({
    where: { id }
  });

  res.status(204).end();
}