import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin } from "@/app/fluxus/lib/auth";
import { executeQuery } from "@/app/fluxus/lib/database";
import { User } from "@/app/fluxus/lib/models";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const auth = authenticateAdmin(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Admin access required" },
        { status: 401 }
      );
    }

    // Fetch pending users
    const pendingUsers = await executeQuery<Array<Omit<User, 'password_hash'>>>(
      `SELECT id, username, approved, is_admin, created_at, updated_at 
       FROM users 
       WHERE approved = FALSE 
       ORDER BY created_at DESC`
    );

    return NextResponse.json({
      success: true,
      data: pendingUsers
    });

  } catch (error) {
    console.error("Failed to fetch pending users:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}