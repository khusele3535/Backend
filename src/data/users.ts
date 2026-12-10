
export type UserRole = "admin" | "user";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  password: string;
}

export type NewUserInput = Omit<User, "id">;

export let users: User[] = [
  {
    id: 1,
    name: "Бат",
    email: "bat@ufe.edu.mn",
    role: "admin",
    password: "securepassword123",
  },
  {
    id: 2,
    name: "Сувд",
    email: "suvd@ufe.edu.mn",
    role: "user",
    password: "suvdpassword456",
  },
  {
    id: 3,
    name: "Болд",
    email: "bold@ufe.edu.mn",
    role: "user",
    password: "boldpassword789",
  },
  {
    id: 4,
    name: "Ану",
    email: "anu@ufe.edu.mn",
    role: "admin",
    password: "anupassword000",
  },
];

let nextUserId: number = 5;

export function findByEmail(
  email: string
): User | undefined {
  return users.find(
    (user) =>
      user.email.toLowerCase() === email.toLowerCase()
  );
}

export function addUser(input: NewUserInput): User {
  const newUser: User = {
    id: nextUserId++,
    ...input,
  };

  users.push(newUser);

  return newUser;
}
