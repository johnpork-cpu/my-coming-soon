import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/app/fluxus/lib/auth";
import { executeQuery } from "@/app/fluxus/lib/database";
import { ExerciseCreate, Exercise } from "@/app/fluxus/lib/models";

export const dynamic = "force-dynamic";

// GET - Get user's exercise entries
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
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const exercises = await executeQuery<Array<Exercise>>(
      `SELECT * FROM exercises 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [auth.userId, limit, offset]
    );

    return NextResponse.json({
      success: true,
      data: exercises
    });

  } catch (error) {
    console.error("Get exercises error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Create new exercise entry
export async function POST(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { type, duration, note } = await request.json();

    // Validation
    if (!type || type.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Exercise type is required" },
        { status: 400 }
      );
    }

    if (!duration || duration <= 0) {
      return NextResponse.json(
        { success: false, error: "Duration must be a positive number" },
        { status: 400 }
      );
    }

    const exerciseData: ExerciseCreate = {
      user_id: auth.userId,
      type: type.trim(),
      duration,
      note: note || null
    };

    const result = await executeQuery<{insertId: number}>(
      `INSERT INTO exercises (user_id, type, duration, note) VALUES (?, ?, ?, ?)`,
      [exerciseData.user_id, exerciseData.type, exerciseData.duration, exerciseData.note]
    );

    // Get the created exercise entry
    const newExercise = await executeQuery<Array<Exercise>>(
      `SELECT * FROM exercises WHERE id = ?`,
      [result.insertId]
    );

    return NextResponse.json({
      success: true,
      data: newExercise[0],
      message: "Exercise logged successfully"
    }, { status: 201 });

  } catch (error) {
    console.error("Create exercise error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
