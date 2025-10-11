import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/app/fluxus/lib/auth";
import { executeQuery } from "@/app/fluxus/lib/database";
import { HabitCreate, Habit } from "@/app/fluxus/lib/models";

export const dynamic = "force-dynamic";

// GET - Get user's habit entries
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
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const habitName = searchParams.get('habit_name');

    let query = `SELECT * FROM habits WHERE user_id = ?`;
    const params: unknown[] = [auth.userId];

    if (habitName) {
      query += ` AND habit_name = ?`;
      params.push(habitName);
    }

    query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const habits = await executeQuery<Array<Habit>>(query, params);

    return NextResponse.json({
      success: true,
      data: habits
    });

  } catch (error) {
    console.error("Get habits error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Create new habit entry
export async function POST(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { habit_name, status } = await request.json();

    // Validation
    if (!habit_name || habit_name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Habit name is required" },
        { status: 400 }
      );
    }

    if (!status || !['completed', 'missed'].includes(status)) {
      return NextResponse.json(
        { success: false, error: "Status must be 'completed' or 'missed'" },
        { status: 400 }
      );
    }

    // Calculate streak count
    
    // Get the last entry for this habit
    const lastHabit = await executeQuery<Array<Habit>>(
      `SELECT * FROM habits 
       WHERE user_id = ? AND habit_name = ? 
       ORDER BY created_at DESC LIMIT 1`,
      [auth.userId, habit_name.trim()]
    );

    let streakCount = 0;
    if (lastHabit.length > 0) {
      const lastEntry = lastHabit[0];
      const lastDate = new Date(lastEntry.created_at).toISOString().split('T')[0];
      
      // If the last entry was yesterday and was completed, increment streak
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      if (lastDate === yesterdayStr && lastEntry.status === 'completed' && status === 'completed') {
        streakCount = lastEntry.streak_count + 1;
      } else if (status === 'completed') {
        streakCount = 1; // Start new streak
      } else {
        streakCount = 0; // Reset streak
      }
    } else if (status === 'completed') {
      streakCount = 1; // First entry, completed
    }

    const habitData: HabitCreate = {
      user_id: auth.userId,
      habit_name: habit_name.trim(),
      status,
      streak_count: streakCount
    };

    const result = await executeQuery<{insertId: number}>(
      `INSERT INTO habits (user_id, habit_name, status, streak_count) VALUES (?, ?, ?, ?)`,
      [habitData.user_id, habitData.habit_name, habitData.status, habitData.streak_count]
    );

    // Get the created habit entry
    const newHabit = await executeQuery<Array<Habit>>(
      `SELECT * FROM habits WHERE id = ?`,
      [result.insertId]
    );

    return NextResponse.json({
      success: true,
      data: newHabit[0],
      message: "Habit logged successfully"
    }, { status: 201 });

  } catch (error) {
    console.error("Create habit error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
