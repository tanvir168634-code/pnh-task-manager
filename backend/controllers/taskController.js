const Task = require('../models/Task');
const User = require('../models/User');

// Create Task (Supervisor / Admin Only)
exports.createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, priority, dueDate } = req.body;

    const userToAssign = await User.findOne({ email: assignedTo });
    if (!userToAssign) {
      return res.status(404).json({ message: 'Assignee user email not found' });
    }

    const task = new Task({
      title,
      description,
      assignedTo: userToAssign._id,
      createdBy: req.user.id,
      priority: priority || 'Medium',
      dueDate
    });

    await task.save();
    const populatedTask = await task.populate('assignedTo', 'name email');
    res.status(201).json(populatedTask);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get Tasks (Supervisor / Admin sees all, Intern sees assigned)
exports.getTasks = async (req, res) => {
  try {
    let tasks;
    if (req.user.role === 'Supervisor' || req.user.role === 'Admin') {
      tasks = await Task.find().populate('assignedTo', 'name email');
    } else {
      tasks = await Task.find({ assignedTo: req.user.id }).populate('assignedTo', 'name email');
    }
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update Task (Title, Description, Status, Priority, DueDate)
exports.updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (dueDate) task.dueDate = dueDate;

    await task.save();
    const updatedTask = await task.populate('assignedTo', 'name email');
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete Task (Supervisor / Admin Only)
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};