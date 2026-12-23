import mongoose from "mongoose";
const TASK_STATUSES = ["todo", "in progress", "review", "done"];
const TASK_PRIORITIES = ["low", "medium", "high", "urgent"];

// validate the task title
export const validateTaskTitle = (title) => {
  if (typeof title !== "string" || !title.trim()) {
    throw new Error("Task title is required.");
  }
  return title.trim();
};

// validate task status
export const validateTaskStatus = (status) => {
  if (!TASK_STATUSES.includes(status)) {
    throw new Error("Invalid Task status.");
  }
  return status;
};

//validate task priority
export const validateTaskPriority = (priority) => {
  if (!TASK_PRIORITIES.includes(priority)) {
    throw new Error("Invalid Task priority.");
  }
  return priority;
};

//validate due date
export const validateDueDate = (dueDate) => {
  if (dueDate === null || dueDate === "") {
    return null;
  }

  const date = new Date(dueDate);
  if (isNaN(date.getTime())) {
    throw new Error("Invalid due date.");
  }
  return date;
};

// Validate MongoDB ObjectId
export const validateObjectId = (id, fieldName = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${fieldName}.`);
  }

  return id;
};

// Validate assignee ID
export const validateAssigneeId = (assigneeId) => {
  if (assigneeId === null || assigneeId === "") {
    return null;
  }

  return validateObjectId(assigneeId, "assignee ID");
};
