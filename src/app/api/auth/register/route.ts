
import { NextResponse } from "next/server";
import { db } from "@/server/db";
import { users, userBalances } from "@/server/db/schema";
import * as bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    const existingUser = await db.query.users.findFirst({
      where: eq(users.username, username),
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Username already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await db.transaction(async (tx) => {
      const [insertedUser] = await tx
        .insert(users)
        .values({ username, password: hashedPassword })
        .returning();

      await tx.insert(userBalances).values({
        userId: insertedUser.id,
        balance: 0,
      });

      return insertedUser;
    });

    return NextResponse.json(
      {
        id: newUser.id,
        username: newUser.username,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
