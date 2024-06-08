//This imports express and others + run the node app on the port ${PORT}     noe
import express from "express";
import cors from "cors";
import records from "./routes/record.js";

const PORT = process.env.PORT || 5050;
const app = express();

app.use(cors());
app.use(express.json());
app.use("/record", records);

// start the Express server
app.listen(PORT, () => {
    console.log(`Server listening at http://localhost:${PORT}`);
});