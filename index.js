import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./db/db.js";
import routes from "./routes.js";
import cookieParser from "cookie-parser";
import path from 'path';
import { fileURLToPath } from 'url';

import { createServer } from 'http';
import { initializeSocket } from './socket.js';
import { login } from "./Controllers/user.js";

dotenv.config({ path: "./.env" });

const app = express();
const httpServer = createServer(app);

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// CORS (only once)
// const allowedOrigins = [
//   "https://netzerojourney.org",
//   "https://www.netzerojourney.org",
//   "http://localhost:3000",
//   "http://localhost:5173"
// ];


// HARD CORS FIX MIDDLEWARE
app.use((req, res, next) => {
  const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://netzerojourney.org",
    "https://www.netzerojourney.org",
  ];

  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
  }

  res.header("Access-Control-Allow-Credentials", "true");
  res.header(
    "Access-Control-Allow-Methods",
    "GET,HEAD,OPTIONS,POST,PUT,PATCH,DELETE"
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});
// END CORS FIX

app.use(express.json());
app.use(cookieParser());

// static & routes...
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get("/", (req, res) => {
  res.send("Hello World");
});

// Explicit login route for /api/token to avoid any routing ambiguity
app.post("/api/token", login);
app.post("/api/token/", login); // handle both with & without trailing slash

initializeSocket(httpServer);

app.use("/api", routes);

connectDB();


// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 8000;
httpServer.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import connectDB from "./db/db.js";
// import routes from "./routes.js";
// import cookieParser from "cookie-parser";

// dotenv.config({ path: "./.env" });

// const app = express();

// const allowedOrigins = [
//   "http://localhost:5173", // Local development
//   "https://net-zero-three.vercel.app" // Deployed frontend
// ];

// app.use(
//   cors({
//     origin: function (origin, callback) {
//       if (!origin || allowedOrigins.includes(origin)) {
//         callback(null, origin);
//       } else {
//         callback(new Error("Not allowed by CORS"));
//       }
//     },
//     methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
//     credentials: true,
//   })
// );

// app.use(express.json());
// app.use(cookieParser());

// app.get("/", (req, res) => {
//   res.send("Hello World");
// });

// app.use("/api", routes);

// connectDB();

// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => {
//   console.log(`Server is running on http://localhost:${PORT}`);
// });
