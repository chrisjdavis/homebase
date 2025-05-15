"use server";

import { LoginSchema } from "@/schemas";
import { getUserByEmail } from "@/data/user";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const login = async (values: z.infer<typeof LoginSchema>) => {
  const validatedFields = LoginSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { email, password } = validatedFields.data;

  try {
    const user = await getUserByEmail(email);

    if (!user || !user.password) {
      return { error: "Invalid credentials!" };
    }

    const passwordsMatch = await bcrypt.compare(password, user.password);

    if (!passwordsMatch) {
      return { error: "Invalid credentials!" };
    }

    // Update lastLogin timestamp
    await prisma.user.update({
      where: { email },
      data: { lastLogin: new Date() },
    });

    return { success: "Logged in successfully!" };
  } catch (error) {
    console.error("Login error:", error);
    return { error: "Something went wrong!" };
  }
}; 