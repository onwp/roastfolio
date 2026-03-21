import { NextResponse } from "next/server";

export async function POST() {
  // TODO: Implement registration with proper password hashing (bcrypt/argon2)
  return NextResponse.json(
    { error: "Registration is not yet available" },
    { status: 501 }
  );
}
