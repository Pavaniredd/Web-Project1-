require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
const Task = require('./models/Task');
const { protect, checkRole } = require('./middleware/authMiddleware');

const app = express();

// --- DB Connection ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log('DB Connection Error:', err));

// --- Middlewares ---
app.use(express.json()); 
app.use(cors({ origin: 'http://localhost:3000' })); // Match with frontend port

// Basic Rate Limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 100, 
});
app.use('/api/', apiLimiter);

// JWT Helper
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// --- AUTH ROUTES ---
app.post('/api/auth/signup', async (req, res) => {
    // Only 'User' role allowed via public signup
    const { username, email, password } = req.body; 
    // Basic input validation omitted for brevity

    try {
        if (await User.findOne({ email })) {
            return res.status(400).json({ message: 'User already exists' });
        }
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const user = await User.create({ username, email, password: hashedPassword, role: 'User' });

        res.status(201).json({
            user: { id: user._id, username: user.username, role: user.role },
            token: generateToken(user._id, user.role),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        
        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                user: { id: user._id, username: user.username, role: user.role },
                token: generateToken(user._id, user.role),
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// --- TASK ROUTES ---

// Manager: Create Task (Requires 'Manager' role)
app.post('/api/tasks', protect, checkRole('Manager'), async (req, res) => {
    const { title, description, assignedTo, dueDate, status } = req.body;

    try {
        // 'assignedTo' should be a valid User ID
        const task = await Task.create({
            title, description, status, dueDate, assignedTo, createdBy: req.user.id
        });
        // LOGGING: Store activity log entry for task creation
        res.status(201).json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Manager/User: Get Tasks (Dashboard Logic)
app.get('/api/tasks', protect, async (req, res) => {
    const userId = req.user.id;
    const role = req.user.role;
    
    // Task query logic for Dashboard: assigned to the user OR created by the user (if Manager)
    const query = {
        $or: [
            { assignedTo: userId }, // Tasks assigned to me (for both roles)
            ...(role === 'Manager' ? [{ createdBy: userId }] : []) // Tasks created by me (Manager only)
        ]
    };

    try {
        // Populate references to show names instead of IDs
        const tasks = await Task.find(query)
            .populate('assignedTo', 'username') 
            .populate('createdBy', 'username'); 

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// User/Manager: Update Task Status
app.put('/api/tasks/:id/status', protect, async (req, res) => {
    const { status } = req.body;
    const taskId = req.params.id;
    const userId = req.user.id;
    
    try {
        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });
        
        const assignedId = task.assignedTo.toString();

        // RBAC: Only the assigned user (or a Manager, though explicit Manager check is omitted here for simplicity of status update) can update the status
        if (assignedId !== userId) {
            return res.status(403).json({ message: 'Not authorized to change this task status.' });
        }
        
        // LOGGING: Capture old status before update
        const oldStatus = task.status;
        task.status = status;
        await task.save();
        // LOGGING: Store activity log entry for status change

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Endpoint for Managers to get all users (for assignment dropdown)
app.get('/api/users', protect, checkRole('Manager'), async (req, res) => {
    try {
        const users = await User.find().select('-password -role'); // Exclude sensitive fields
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));