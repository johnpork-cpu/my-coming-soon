import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/app/fluxus/lib/auth";
import { executeQuery } from "@/app/fluxus/lib/database";
import { TaskCreate, Task } from "@/app/fluxus/lib/models";

export const dynamic = "force-dynamic";

// GET - Get user's tasks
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
    const status = searchParams.get('status');

    let query = `SELECT * FROM tasks WHERE user_id = ?`;
    const params: unknown[] = [auth.userId];

    if (status && ['completed', 'pending'].includes(status)) {
      query += ` AND status = ?`;
      params.push(status);
    }

    query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const tasks = await executeQuery<Array<Task>>(query, params);

    return NextResponse.json({
      success: true,
      data: tasks
    });

  } catch (error) {
    console.error("Get tasks error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Create new task
export async function POST(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { title, difficulty, note } = await request.json();

    // Validation
    if (!title || title.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Task title is required" },
        { status: 400 }
      );
    }

    if (!difficulty || !['easy', 'medium', 'hard'].includes(difficulty)) {
      return NextResponse.json(
        { success: false, error: "Difficulty must be 'easy', 'medium', or 'hard'" },
        { status: 400 }
      );
    }

    const taskData: TaskCreate = {
      user_id: auth.userId,
      title: title.trim(),
      difficulty,
      status: 'pending',
      note: note || null
    };

    const result = await executeQuery<{insertId: number}>(
      `INSERT INTO tasks (user_id, title, difficulty, status, note) VALUES (?, ?, ?, ?, ?)`,
      [taskData.user_id, taskData.title, taskData.difficulty, taskData.status, taskData.note]
    );

    // Get the created task
    const newTask = await executeQuery<Array<Task>>(
      `SELECT * FROM tasks WHERE id = ?`,
      [result.insertId]
    );

    return NextResponse.json({
      success: true,
      data: newTask[0],
      message: "Task created successfully"
    }, { status: 201 });

  } catch (error) {
    console.error("Create task error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT - Update task
export async function PUT(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { taskId, title, difficulty, status, note, grade } = await request.json();

    if (!taskId) {
      return NextResponse.json(
        { success: false, error: "Task ID is required" },
        { status: 400 }
      );
    }

    // Validation
    if (title !== undefined && (!title || title.trim().length === 0)) {
      return NextResponse.json(
        { success: false, error: "Task title cannot be empty" },
        { status: 400 }
      );
    }

    if (difficulty !== undefined && !['easy', 'medium', 'hard'].includes(difficulty)) {
      return NextResponse.json(
        { success: false, error: "Difficulty must be 'easy', 'medium', or 'hard'" },
        { status: 400 }
      );
    }

    if (status !== undefined && !['completed', 'pending'].includes(status)) {
      return NextResponse.json(
        { success: false, error: "Status must be 'completed' or 'pending'" },
        { status: 400 }
      );
    }

    if (grade !== undefined && (grade < 1 || grade > 10)) {
      return NextResponse.json(
        { success: false, error: "Grade must be between 1 and 10" },
        { status: 400 }
      );
    }

    // Check if task exists and belongs to user
    const existingTasks = await executeQuery<Array<Task>>(
      `SELECT * FROM tasks WHERE id = ? AND user_id = ?`,
      [taskId, auth.userId]
    );

    if (existingTasks.length === 0) {
      return NextResponse.json(
        { success: false, error: "Task not found" },
        { status: 404 }
      );
    }

    // Build update query dynamically
    const updateFields: string[] = [];
    const updateValues: unknown[] = [];

    if (title !== undefined) {
      updateFields.push('title = ?');
      updateValues.push(title.trim());
    }

    if (difficulty !== undefined) {
      updateFields.push('difficulty = ?');
      updateValues.push(difficulty);
    }

    if (status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(status);
    }

    if (note !== undefined) {
      updateFields.push('note = ?');
      updateValues.push(note);
    }

    if (grade !== undefined) {
      updateFields.push('grade = ?');
      updateValues.push(grade);
    }

    if (updateFields.length === 0) {
      return NextResponse.json(
        { success: false, error: "No fields to update" },
        { status: 400 }
      );
    }

    updateFields.push('updated_at = NOW()');
    updateValues.push(taskId, auth.userId);

    const result = await executeQuery<{affectedRows: number}>(
      `UPDATE tasks SET ${updateFields.join(', ')} WHERE id = ? AND user_id = ?`,
      updateValues
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, error: "Task not found or no changes made" },
        { status: 404 }
      );
    }

    // Get the updated task
    const updatedTask = await executeQuery<Array<Task>>(
      `SELECT * FROM tasks WHERE id = ? AND user_id = ?`,
      [taskId, auth.userId]
    );

    return NextResponse.json({
      success: true,
      data: updatedTask[0],
      message: "Task updated successfully"
    });

  } catch (error) {
    console.error("Update task error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Delete task
export async function DELETE(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { taskId } = await request.json();

    if (!taskId) {
      return NextResponse.json(
        { success: false, error: "Task ID is required" },
        { status: 400 }
      );
    }

    // Check if task exists and belongs to user
    const existingTasks = await executeQuery<Array<Task>>(
      `SELECT * FROM tasks WHERE id = ? AND user_id = ?`,
      [taskId, auth.userId]
    );

    if (existingTasks.length === 0) {
      return NextResponse.json(
        { success: false, error: "Task not found" },
        { status: 404 }
      );
    }

    // Delete the task
    const result = await executeQuery<{affectedRows: number}>(
      `DELETE FROM tasks WHERE id = ? AND user_id = ?`,
      [taskId, auth.userId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, error: "Task not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Task deleted successfully"
    });

  } catch (error) {
    console.error("Delete task error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
