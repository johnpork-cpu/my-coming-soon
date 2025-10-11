import { NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/app/fluxus/lib/database";
import { verifyPassword, generateToken, setAuthCookie } from "@/app/fluxus/lib/auth";
import { LoginResponse, User } from "@/app/fluxus/lib/models";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest): Promise<NextResponse<LoginResponse>> {
  try {
    const { username, password } = await request.json();

    // Validation
    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: "Username and password are required" },
        { status: 400 }
      );
    }

    // Find user
    const users = await executeQuery<Array<User>>(
      "SELECT id, username, password_hash, approved, is_admin FROM users WHERE username = ?",
      [username]
    );

    if (users.length === 0) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const user = users[0];

    // Check if account is approved
    if (!user.approved) {
      return NextResponse.json(
        { success: false, error: "Your account is pending approval. Please wait for admin approval." },
        { status: 403 }
      );
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password_hash);
    if (!isValidPassword) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      username: user.username,
      approved: user.approved,
      is_admin: user.is_admin,
      created_at: user.created_at,
      updated_at: user.updated_at
    });

    // Set HTTP-only cookie
    const response = NextResponse.json(
      { 
        success: true,
        token,
        user: {
          id: user.id,
          username: user.username,
          approved: user.approved,
          is_admin: user.is_admin,
          created_at: user.created_at,
          updated_at: user.updated_at
        }
      },
      { status: 200 }
    );

    response.headers.set('Set-Cookie', setAuthCookie(token));

    return response;

  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}