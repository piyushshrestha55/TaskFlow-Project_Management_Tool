import {
  createProjectTask,
  getMyTasks,
  getProjectTasks,
  getTasksByProject,
  updateProjectTask,
  deleteProjectTask
} from "../../service/task.service.js";
import { handleTaskError } from "../../utils/taskErrorHandle.js";

const loadTasks = async (req, res) => {
  try {
    const userId = req.user.id; //getting the id through the jwt token

    //extracting all the tasks of the projects
    const tasks = await getProjectTasks(userId);

    return res.status(200).json({
      success: true,
      tasks
    });
  } catch (error) {
    return handleTaskError(res, error, "Failed to fetch tasks.");
  }
};

// get the task of specific project
const loadTasksByProject = async (req, res) => {
  try {
    const userId = req.user.id;
    const { projectId } = req.params;
    const tasks = await getTasksByProject(userId, projectId);
    return res.status(200).json({
      success: true,
      tasks
    });
  } catch (error) {
    return handleTaskError(res, error, "Failed to fetch tasks.");
  }
};

// load your tasks
const loadMyTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const tasks = await getMyTasks(userId);
    return res.status(200).json({
      success: true,
      tasks
    });
  } catch (error) {
    return handleTaskError(res, error, "Failed to fetch your tasks.");
  }
};

// create a task in a project
const createTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { projectId } = req.params;
    const taskData = req.body;
    const task = await createProjectTask(userId, projectId, taskData);
    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      task
    });
  } catch (error) {
    return handleTaskError(res, error, "Failed to create task.");
  }
};

// update the task
const updateTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { taskId } = req.params;
    const taskData = req.body;

    const task = await updateProjectTask(taskId, taskData, userId);
    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      task
    });
  } catch (error) {
    return handleTaskError(res, error, "Failed to update task.");
  }
};

//delete a task
const deleteTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { taskId } = req.params;

    const result = await deleteProjectTask(taskId, userId);

    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    return handleTaskError(res, error, "Failed to delete task.");
  }
};
export {
  loadTasks,
  loadMyTasks,
  createTask,
  updateTask,
  loadTasksByProject,
  deleteTask
};
