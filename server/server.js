const express = require("express");
const cors = require("cors");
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

const errorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/courses", courseRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/generate", generationRoutes);
app.use("/api/me", userRoutes);
app.use("/api/youtube", youtubeRoutes);

app.use(errorHandler);

app.get("/", (req, res) => {
    res.json({ message: "CourseCraft.Ai backend is running" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}...`);
    });
};

startServer();