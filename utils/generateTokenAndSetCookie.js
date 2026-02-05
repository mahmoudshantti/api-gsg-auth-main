import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

export function generateTokenAndSetCookie(userId, res) {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '1d' });
    if(!token) {
        return res.status(500).json({ error: 'Failed to generate token' });
    }
    res.cookie('accessToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000, // 1 day
    });
    return token;
}