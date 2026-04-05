const PORT = process.env.PORT || 3000;

import dotenv from 'dotenv';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
// import { connectMongoDb } from './connection.js';
import router from './routes/index.js';


dotenv.config();
const app = express();

const allowedOrigins = [
  "http://localhost:5173",
];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin) return callback(null, true); // allow non-browser requests like Postman
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));


// connectMongoDb(process.env.DATABASE_URL)
//     .then(() => console.log("Mongodb is connected"))
//     .catch(err => console.error("Failed to connect to MongoDB", err));

app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(express.json());
app.use("/api",router);

app.get("/api/user/me", (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});