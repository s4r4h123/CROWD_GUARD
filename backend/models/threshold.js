const thresholdSchema = new mongoose.Schema({
    sensorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Sensor",
        unique: true
    },
    warningLimit: Number,
    criticalLimit: Number,
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
}, { timestamps: true });

module.exports = mongoose.model("Threshold", thresholdSchema);