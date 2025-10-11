import { NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/app/fluxus/lib/database";
import { hashPassword } from "@/app/fluxus/lib/auth";
import { RegisterResponse } from "@/app/fluxus/lib/models";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest): Promise<NextResponse<RegisterResponse>> {
  try {
    const { username, password } = await request.json();

    // Validation
    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: "Username and password are required" },
        { status: 400 }
      );
    }

    if (username.length < 3 || username.length > 20) {
      return NextResponse.json(
        { success: false, error: "Username must be between 3 and 20 characters" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    // Check if username already exists
    const existingUsers = await executeQuery<Array<{id: number}>>(
      "SELECT id FROM users WHERE username = ?",
      [username]
    );

    if (existingUsers.length > 0) {
      return NextResponse.json(
        { success: false, error: "Username already exists" },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user (pending approval)
    await executeQuery<{insertId: number}>(
      "INSERT INTO users (username, password_hash, approved) VALUES (?, ?, ?)",
      [username, passwordHash, false]
    );

    return NextResponse.json(
      { 
        success: true,
        message: "User registered successfully. Your account is pending approval."
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}