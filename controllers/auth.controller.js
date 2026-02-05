import { registerSchema } from "../utils/validationSchema.js";
import User from "../model/user.model.js";
import bcrypt from "bcryptjs";
import { generateTokenAndSetCookie } from "../utils/generateTokenAndSetCookie.js";


export const register = async (req, res) => {
    const { username, email, password, confirmPassword } = req.body;
    if(!username || !email || !password || !confirmPassword) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    const { error } = registerSchema.validate(req.body);
    if(error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    try {
        const existUsername = await User.findOne({ username }).lean();
        if(existUsername) {
            return res.status(400).json({ error: 'Username already exists' });
        }
        const existEmail = await User.findOne({ email }).lean();
        if(existEmail) {
            return res.status(400).json({ error: 'Email already exists' });
        };
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const user = new User({
            username,
            email,
            password: hashedPassword,
        });
        await user.save();
        return res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.log('we have error in register', error);
        res.status(500).json({ error: 'Something went wrong', error: error.message });
    }
};

export const login = async (req, res) => {
    const { username, email, password } = req.body;
    if(!password || (!username && !email)) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    try {
        const user = await User.findOne({
            $or: [
                { username },
                { email },
            ]
        }).lean();
        if(!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid) {
            return res.status(400).json({ error: 'Email or password is Incorrect' });
        }
        await generateTokenAndSetCookie(user._id, res);
        return res.status(200).json({ message: 'Login successful', user: {
            id: user._id,
            username: user.username,
            email: user.email,
        } });
    } catch (error) {
        console.log('we have error in login', error.message);
        res.status(500).json({ error: 'Something went wrong', error: error.message});
    }
};

export const logout = (req, res) => {
    try {
        res.clearCookie('accessToken');
        return res.status(200).json({ message: 'Logout successful' });
    } catch (error) {
        console.log('we have error in logout', error.message);
        res.status(500).json({ error: 'Something went wrong' });
    }
};

export const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password').lean();
        if(!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        return res.status(200).json({ user });
    } catch (error) {
        console.log('we have error in getUser', error.message);
        res.status(500).json({ error: 'Something went wrong' });
    }
};