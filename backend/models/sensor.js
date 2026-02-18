const sensorSchema = new mongoose.Schema({
    name: String,
    location: String,
    type: {
        type: String,
        enum: ["RFID", "WSN"]
    }
}, { timestamps: true });

module.exports = mongoose.model("Sensor", sensorSchema);