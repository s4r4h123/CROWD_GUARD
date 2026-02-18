const alertSchema = new mongoose.Schema({
    sensorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Sensor"
    },
    crowdCount: Number,
    level: {
        type: String,
        enum: ["WARNING", "CRITICAL"]
    },
    status: {
        type: String,
        default: "ACTIVE"
    },
    acknowledgedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
}, { timestamps: true });

module.exports = mongoose.model("Alert", alertSchema);