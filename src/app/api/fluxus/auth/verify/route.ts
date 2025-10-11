import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/app/fluxus/lib/auth";
import { executeQuery } from "@/app/fluxus/lib/database";
import { User } from "@/app/fluxus/lib/models";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    // Get user details from database
    const users = await executeQuery<Array<User>>(
      "SELECT id, username, approved, is_admin, created_at, updated_at FROM users WHERE id = ?",
      [auth.userId]
    );

    if (users.length === 0) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const user = users[0];

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        approved: user.approved,
        is_admin: user.is_admin,
        created_at: user.created_at,
        updated_at: user.updated_at
      }
    });

  } catch (error) {
    console.error("Auth verification error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
