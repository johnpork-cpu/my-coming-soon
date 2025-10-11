import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/app/fluxus/lib/auth";
import { executeQuery } from "@/app/fluxus/lib/database";
import { MoodCreate, Mood } from "@/app/fluxus/lib/models";

export const dynamic = "force-dynamic";

// GET - Get user's mood entries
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
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

    const moods = await executeQuery<Array<Mood>>(
      `SELECT * FROM moods 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [auth.userId, limit, offset]
    );

    return NextResponse.json({
      success: true,
      data: moods
    });

  } catch (error) {
    console.error("Get moods error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Create new mood entry
export async function POST(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { mood_value, note } = await request.json();

    // Validation
    if (!mood_value || mood_value < 1 || mood_value > 10) {
      return NextResponse.json(
        { success: false, error: "Mood value must be between 1 and 10" },
        { status: 400 }
      );
    }

    const moodData: MoodCreate = {
      user_id: auth.userId,
      mood_value,
      note: note || null
    };

    const result = await executeQuery<{insertId: number}>(
      `INSERT INTO moods (user_id, mood_value, note) VALUES (?, ?, ?)`,
      [moodData.user_id, moodData.mood_value, moodData.note]
    );

    // Get the created mood entry
    const newMood = await executeQuery<Array<Mood>>(
      `SELECT * FROM moods WHERE id = ?`,
      [result.insertId]
    );

    return NextResponse.json({
      success: true,
      data: newMood[0],
      message: "Mood logged successfully"
    }, { status: 201 });

  } catch (error) {
    console.error("Create mood error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}