import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin } from "@/app/fluxus/lib/auth";
import { executeQuery } from "@/app/fluxus/lib/database";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    // Verify admin authentication
    const auth = authenticateAdmin(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Admin access required" },
        { status: 401 }
      );
    }

    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID is required" },
        { status: 400 }
      );
    }

    // Check if user exists and is pending
    const users = await executeQuery<Array<{id: number, approved: boolean}>>(
      "SELECT id, approved FROM users WHERE id = ?",
      [userId]
    );

    if (users.length === 0) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    if (users[0].approved) {
      return NextResponse.json(
        { success: false, error: "User is already approved" },
        { status: 400 }
      );
    }

    // Delete rejected user (CASCADE will handle related data)
    const result = await executeQuery<{affectedRows: number}>(
      "DELETE FROM users WHERE id = ?",
      [userId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, error: "Failed to reject user" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "User rejected and removed successfully"
    });

  } catch (error) {
    console.error("Failed to reject user:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}