
export interface Book {
  id: number;
  title: string;
  price: number;
  isAvailable: boolean;
}

export type NewBookInput = Omit<
  Book,
  "id" | "isAvailable"
> & Partial<Pick<Book, "isAvailable">>;

export let books: Book[] = [
  {
    id: 1,
    title: "Хөх судар",
    price: 25000,
    isAvailable: true,
  },
  {
    id: 2,
    title: "Тунгалаг тамир",
    price: 18000,
    isAvailable: true,
  },
  {
    id: 3,
    title: "Ногоон морь",
    price: 15000,
    isAvailable: false,
  },
];

let nextBookId: number = 4;

export function addBook(input: NewBookInput): Book {
  const book: Book = {
    id: nextBookId++,
    isAvailable: true,
    ...input,
  };

  books.push(book);

  return book;
}
