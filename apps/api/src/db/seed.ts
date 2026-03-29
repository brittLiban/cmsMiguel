import argon2 from "argon2";

import { prisma } from "./client.js";

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    return;
  }

  const existingAdmin = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingAdmin) {
    return;
  }

  const passwordHash = await argon2.hash(password);

  await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: "ADMIN",
      firstName: "Store",
      lastName: "Admin",
    },
  });
};

const run = async () => {
  await seedAdmin();
  await prisma.$disconnect();
};

void run();

