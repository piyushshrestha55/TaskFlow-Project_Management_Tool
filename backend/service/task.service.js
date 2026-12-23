import Task from "../model/Task.js";
import { getUserProjects } from "./project.service.js";

import {
  validateTaskTitle,
  validateTaskStatus,
  validateTaskPriority,
  validateDueDate,
  validateObjectId,
  validateAssigneeId
} from "../validator/task.validator.js";

const getUserProjectIds = async (userId) => {
  const projects = await getUserProjects(userId);
  return projects.map((project) => project._id);
};

// Check whether the user has access to a project
const checkProjectAccess = async (userId, projectId) => {
  const projectIds = await getUserProjectIds(userId);

  const hasAccess = projectIds.some(
    (id) => id.toString() === projectId.toString()
  );

  if (!hasAccess) {
    throw new Error("Project not found or access denied.");
  }
  return true;
};

//Getting all the project tasks

export const getProjectTasks = async (userId) => {
  const projectIds = await getUserProjectIds(userId);
  return await Task.find({ projectId: { $in: projectIds } })
    .populate("assigneeId", "name email")
    .sort({ createdAt: -1 });
};

//Get all task for a specific project
export const getTasksByProject = async (userId, projectId) => {
  await checkProjectAccess(userId, projectId);

  return Task.find({ projectId })
    .populate("assigneeId", "name email")
    .sort({ createdAt: -1 });
};

//getting the tasks only assigned to the user
export const getMyTasks = async (userId) => {
  const projectIds = await getUserProjectIds(userId);
  return await Task.find({
    projectId: { $in: projectIds },
    assigneeId: userId
  })
    .populate("assigneeId", "name email")
    .populate("projectId", "name")
    .sort({ createdAt: -1 });
};
//getting the total tasks count of the projects
export const getTaskCount = async (userId) => {
  const projectIds = await getUserProjectIds(userId);
  return await Task.countDocuments({ projectId: { $in: projectIds } });
};

// Count only tasks assigned to the current user
export const getMyTaskCount = async (userId) => {
  const projectIds = await getUserProjectIds(userId);

  return Task.countDocuments({
    projectId: { $in: projectIds },
    assigneeId: userId
  });
};

// Create a task inside a project
export const createProjectTask = async (userId, projectId, taskData) => {
  await checkProjectAccess(userId, projectId);
  const {
    title,
    description = "",
    assigneeId = null,
    status = "todo",
    priority = "medium",
    dueDate = null
  } = taskData;

  const validatedTitle = validateTaskTitle(title);
  validateTaskStatus(status);
  validateTaskPriority(priority);

  const validatedAssigneeId = validateAssigneeId(assigneeId);

  if (validatedAssigneeId) {
    await validateAssignee(projectId, validatedAssigneeId);
  }

  const task = await Task.create({
    title: validatedTitle,
    description,
    projectId,
    assigneeId: validatedAssigneeId,
    status,
    priority,
    dueDate: validateDueDate(dueDate)
  });

  return await Task.findById(task._id).populate("assigneeId", "name email");
};

//update the task description
export const updateProjectTask = async (taskId, taskData, userId) => {
  validateObjectId(taskId, "task ID");
  const task = await Task.findById(taskId);
  if (!task) {
    throw new Error("Task not found.");
  }

  //checking whether the user has the access to the Task Project
  await checkProjectAccess(userId, task.projectId);

  // Validate and update title
  if (taskData.title !== undefined) {
    task.title = validateTaskTitle(taskData.title);
  }

  // Update description
  if (taskData.description !== undefined) {
    if (typeof taskData.description !== "string") {
      throw new Error("Description must be a string.");
    }

    task.description = taskData.description.trim();
  }

  // Validate and update status
  if (taskData.status !== undefined) {
    task.status = validateTaskStatus(taskData.status);
  }

  // Validate and update priority
  if (taskData.priority !== undefined) {
    task.priority = validateTaskPriority(taskData.priority);
  }

  // Validate and update assignee
  if (taskData.assigneeId !== undefined) {
    const assigneeId = validateAssigneeId(taskData.assigneeId);

    if (assigneeId) {
      await validateAssignee(task.projectId, assigneeId);
    }

    task.assigneeId = assigneeId;
  }

  // Validate and update due date
  if (taskData.dueDate !== undefined) {
    task.dueDate = validateDueDate(taskData.dueDate);
  }

  // Save changes
  await task.save();

  // Return updated task with populated information
  return populateTask(Task.findById(taskId));
};

// Delete a task from a project
export const deleteProjectTask = async (taskId, userId) => {
  const task = await Task.findById(taskId);

  if (!task) {
    throw new Error("Task not found.");
  }

  // Check whether the user has access to the task's project
  await checkProjectAccess(userId, task.projectId);

  await Task.findByIdAndDelete(taskId);

  return {
    message: "Task deleted successfully."
  };
};
