import express from 'express';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/connectDB.confg.js';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
const app = express();
const Port = process.env.PORT;

//routers
import authRouter from './router/auth.router.js';

//middlewares
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: ['http://localhost:3001', 'https://react-project-jade-gamma-92.vercel.app/', 'https://api-gsg-auth.vercel.app/'],
    credentials: true
}));

app.use('/api/auth', authRouter);

app.listen(Port, () => {
    connectDB();
    console.log(`Server is running on port ${Port}`);
});