export const taskErrorStatus = {
  // 404 - Not Found
  "Task not found.": 404,
  "Project not found or access denied.": 404,
  "Assignee not found.": 404,

  // 403 - Forbidden
  "You are not authorized to access this project.": 403,
  "Assignee is not a member of this project.": 403,

  // 400 - Bad Request
  "Invalid task ID.": 400,
  "Invalid project ID.": 400,
  "Invalid assignee ID.": 400,
  "Task title is required.": 400,
  "Task title cannot be empty.": 400,
  "Invalid task status.": 400,
  "Invalid task priority.": 400,
  "Invalid due date.": 400,
  "Description must be a string.": 400
};

export const handleTaskError = (
  res,
  error,
  fallbackMessage = "Internal server error."
) => {
  const message =
    typeof error?.message === "string" ? error.message.trim() : "";

  const status = taskErrorStatus[message];

  if (status) {
    return res.status(status).json({
      success: false,
      message
    });
  }

  console.error("Task operation error:", error);

  return res.status(500).json({
    success: false,
    message: fallbackMessage
  });
};
