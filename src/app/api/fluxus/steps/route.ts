import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/app/fluxus/lib/auth";
import { executeQuery } from "@/app/fluxus/lib/database";
import { StepsCreate, Steps } from "@/app/fluxus/lib/models";

export const dynamic = "force-dynamic";

// GET - Get user's steps entries
export async function GET(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '30'); // Default to last 30 days
    const offset = parseInt(searchParams.get('offset') || '0');

    const steps = await executeQuery<Array<Steps>>(
      `SELECT * FROM steps 
       WHERE user_id = ? 
       ORDER BY date DESC 
       LIMIT ? OFFSET ?`,
      [auth.userId, limit, offset]
    );

    return NextResponse.json({
      success: true,
      data: steps
    });

  } catch (error) {
    console.error("Get steps error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Create or update steps entry
export async function POST(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { steps, date } = await request.json();

    // Validation
    if (!steps || steps < 0) {
      return NextResponse.json(
        { success: false, error: "Steps must be a positive number" },
        { status: 400 }
      );
    }

    if (!date) {
      return NextResponse.json(
        { success: false, error: "Date is required" },
        { status: 400 }
      );
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return NextResponse.json(
        { success: false, error: "Date must be in YYYY-MM-DD format" },
        { status: 400 }
      );
    }

    const stepsData: StepsCreate = {
      user_id: auth.userId,
      steps,
      date
    };

    // Check if entry already exists for this date
    const existingSteps = await executeQuery<Array<Steps>>(
      `SELECT * FROM steps WHERE user_id = ? AND date = ?`,
      [auth.userId, date]
    );

    if (existingSteps.length > 0) {
      // Update existing entry
      await executeQuery<{affectedRows: number}>(
        `UPDATE steps SET steps = ? WHERE user_id = ? AND date = ?`,
        [steps, auth.userId, date]
      );
    } else {
      // Create new entry
      await executeQuery<{insertId: number}>(
        `INSERT INTO steps (user_id, steps, date) VALUES (?, ?, ?)`,
        [stepsData.user_id, stepsData.steps, stepsData.date]
      );
    }

    // Get the updated/created steps entry
    const stepsEntry = await executeQuery<Array<Steps>>(
      `SELECT * FROM steps WHERE user_id = ? AND date = ?`,
      [auth.userId, date]
    );

    return NextResponse.json({
      success: true,
      data: stepsEntry[0],
      message: existingSteps.length > 0 ? "Steps updated successfully" : "Steps logged successfully"
    }, { status: 201 });

  } catch (error) {
    console.error("Create/update steps error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
