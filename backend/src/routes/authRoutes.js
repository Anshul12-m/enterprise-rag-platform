const express = require('express');
const { register, login, getProfile } = require('../controllers/authController');
const protect = require('../middleware/authMiddleware');

const authRouter = express.Router();

authRouter.post('/api/auth/register',register)

authRouter.post("/api/auth/login", login);
authRouter.get("/api/auth/me",protect, getProfile);

module.exports = authRouter;