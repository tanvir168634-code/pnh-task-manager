const User = require('../models/User');
const Task = require('../models/Task');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register User
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'Intern',
      department
    });

    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login User
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid Credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid Credentials' });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update User Profile (Name & Department)
exports.updateProfile = async (req, res) => {
  try {
    const { name, department } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = name.trim();
    if (department !== undefined && department.trim()) {
      user.department = department.trim();
    }

    await user.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
};

// Change User Password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Please provide both current and new passwords' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters long' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to change password', error: error.message });
  }
};

// Get All Interns Overview with Task Stats (Admin View)
exports.getInternsOverview = async (req, res) => {
  try {
    const interns = await User.find({ role: 'Intern' }).select('-password');
    const tasks = await Task.find();

    const internsOverview = interns.map((intern) => {
      const assignedTasks = tasks.filter(
        (task) => task.assignedTo && task.assignedTo.toString() === intern._id.toString()
      );

      const totalAssigned = assignedTasks.length;
      const completedCount = assignedTasks.filter((t) => t.status === 'Completed').length;
      const inProgressCount = assignedTasks.filter((t) => t.status === 'In Progress').length;
      const pendingCount = assignedTasks.filter((t) => t.status === 'Pending').length;

      return {
        _id: intern._id,
        name: intern.name,
        email: intern.email,
        department: intern.department,
        assignedTasks: totalAssigned,
        completedTasks: completedCount,
        inProgressTasks: inProgressCount,
        pendingTasks: pendingCount,
        isFree: totalAssigned === 0,
        statusLabel: totalAssigned === 0 ? 'Free' : `${totalAssigned} Active Tasks`
      };
    });

    res.status(200).json(internsOverview);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch interns overview', error: error.message });
  }
};