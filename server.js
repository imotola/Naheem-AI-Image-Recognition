 
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const nodeUtil = require("util");

if (typeof nodeUtil.isNullOrUndefined !== "function") {
    nodeUtil.isNullOrUndefined = (v) => v === null || v === undefined;
}

if (typeof nodeUtil.isArray !== "function") {
    nodeUtil.isArray = Array.isArray;
}
const tf = require("@tensorflow/tfjs-node");
const mobilenet = require("@tensorflow-models/mobilenet");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const upload = multer({
    storage: multer.memoryStorage()
});

// Load MobileNet AI
let model;

async function startServer() {
    try {
        console.log("Loading MobileNet AI...");

        await tf.ready();

        model = await mobilenet.load();
        
        console.log("MobileNet AI loaded successfully!");
        console.log("THIS IS THE CORRECT SERVER FILE");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.log("ACTUAL IMAGE ERROR:", error);
        console.error("Server startup error:", error);
    }
}

// Test backend connection
app.get("/", (req, res) => {
    res.send("AI Image Recognition Backend is working!");
});

// Image recognition endpoint
app.post("/recognize", upload.single("image"), async (req, res) => {
    console.log("RECOGNIZE ROUTE REACHED");
    if (!req.file) {
    return res.status(400).json({
        success: false,
        error: "No image uploaded"
    });
}
    console.log("Recognize route reached");
console.log("Uploaded file:", req.file);
    try {
        if (!req.file) {
            return res.status(400).json({
                error: "Please upload an image."
            });
        }

         const imageTensor = tf.node.decodeImage(req.file.buffer, 3);
const predictions = await model.classify(imageTensor);
imageTensor.dispose();

return res.status(200).json({
    success: true,
    predictions: predictions
    });
} catch (error) {
    console.error("Recognition error:", error);

    return res.status(500).json({
        success: false,
        error: "Image recognition failed."
    });
}
});



app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
startServer(); 
