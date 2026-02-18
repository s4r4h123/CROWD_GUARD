const crowdSchema = new mongoose.Schema({
    sensorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Sensor"
    },
    crowdCount: Number
}, { timestamps: true });

module.exports = mongoose.model("CrowdData", crowdSchema);