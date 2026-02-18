const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// -------------------
// MongoDB Connection
// -------------------
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log("Mongo Error:", err));


// -------------------
// Models
// -------------------

const Sensor = mongoose.model("Sensor", new mongoose.Schema({
    name: String,
    location: String,
    threshold: Number,
    currentCount: { type: Number, default: 0 }
}));

const Alert = mongoose.model("Alert", new mongoose.Schema({
    sensorId: mongoose.Schema.Types.ObjectId,
    location: String,
    crowdCount: Number,
    threshold: Number,
    status: { type: String, default: "pending" }, // pending | acknowledged
    createdAt: { type: Date, default: Date.now }
}));


// -------------------
// Simulated Sensor Data
// -------------------

function simulateSensorData() {
    setInterval(async () => {
        try {
            const sensors = await Sensor.find();

            for (let sensor of sensors) {

                // Generate random crowd count
                const randomCount = Math.floor(Math.random() * 200);

                sensor.currentCount = randomCount;
                await sensor.save();

                console.log(`Sensor ${sensor.name} count: ${randomCount}`);

                // Threshold Check
                if (randomCount > sensor.threshold) {
                    console.log("Threshold exceeded!");

                    await Alert.create({
                        sensorId: sensor._id,
                        location: sensor.location,
                        crowdCount: randomCount,
                        threshold: sensor.threshold
                    });
                }
            }

        } catch (error) {
            console.log("Simulation Error:", error);
        }
    }, 10000); // every 10 seconds
}


// Start simulation after DB connection
mongoose.connection.once("open", () => {
    simulateSensorData();
});


// -------------------
// Routes
// -------------------

app.use("/api/auth", require("./routes/auth"));

// Get all sensors
app.get("/api/sensors", async (req, res) => {
    const sensors = await Sensor.find();
    res.json(sensors);
});
app.get("/test", (req, res) => {
    res.send("API working");
});
//
app.get("/add-test-sensor", async (req, res) => {
    const sensor = new Sensor({
        name: "Sensor A",
        location: "Main Gate",
        threshold: 100
    });
    await sensor.save();
    res.send("Test Sensor Added");
});
// Add sensor
app.post("/api/sensors", async (req, res) => {
    const { name, location, threshold } = req.body;

    const sensor = new Sensor({ name, location, threshold });
    await sensor.save();

    res.json(sensor);
});

// Get alerts
app.get("/api/alerts", async (req, res) => {
    const alerts = await Alert.find().sort({ createdAt: -1 });
    res.json(alerts);
});

// Acknowledge alert
app.put("/api/alerts/:id/acknowledge", async (req, res) => {
    const alert = await Alert.findByIdAndUpdate(
        req.params.id,
        { status: "acknowledged" },
        { new: true }
    );

    res.json(alert);
});


// -------------------
// Test Route
// -------------------
app.get("/", (req, res) => {
    res.send("Crowd Monitoring Backend Running");
});


// -------------------
// Start Server
// -------------------
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});