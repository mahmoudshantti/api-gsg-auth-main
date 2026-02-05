import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import User from '../model/user.model.js';
dotenv.config();

export const protectedRoute = async (req, res, next) => {
    const token = req.cookies.accessToken;
    if(!token) {
        return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }
    try {
        const decoded = jwt.decode(token, process.env.JWT_SECRET);
        if(!decoded) {
            return res.status(401).json({ error: 'Unauthorized: Invalid token' });
        }
        const user = await User.findById(decoded.userId);
        if(!user) {
            return res.status(401).json({ error: 'User not found' });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(500).json({ error: 'Internal server error' });
    }
};