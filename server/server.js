const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const dns = require("dns");
const dnsServers = process.env.MONGODB_DNS_SERVERS?.split(",")
    .map((server) => server.trim())
    .filter(Boolean);

if (dnsServers?.length) {
    dns.setServers(dnsServers);
}

const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const courseRoutes = require("./routes/courseRoutes");
const moduleRoutes = require("./routes/moduleRoutes");
const lessonRoutes = require("./routes/lessonRoutes");
const generationRoutes = require("./routes/generationRoutes");
const youtubeRoutes = require("./routes/youtubeRoutes");
const audioRoutes = require("./routes/audioRoutes");
const activityRoutes = require("./routes/activityRoutes");

const errorHandler = require("./middlewares/errorHandler");

const app = express();

// Websites allowed to call this API (comma-separated, no trailing slash needed)
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean);

app.use(helmet());
app.use(
    cors({
        origin(origin, callback) {
            // Requests without an Origin header (health checks, curl) are allowed
            callback(null, !origin || allowedOrigins.includes(origin));
        }
    })
);
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "CourseCraft.Ai backend is running" });
});

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use("/api/courses", courseRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/generate", generationRoutes);
app.use("/api/me", userRoutes);
app.use("/api/youtube", youtubeRoutes);
app.use("/api/audio", audioRoutes);
app.use("/api/activity", activityRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}...`);
    });
};

startServer();