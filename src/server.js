import dotenv from "dotenv"
import connectDB from "./config/db.js"
import app from "./app.js"
dotenv.config({
    path: './env'
})

const PORT = process.env.PORT || 5000;

connectDB()
.then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running at http://localhost:${PORT}`);
        });
    })
.catch((error) => {
        console.log("Database connection failed:", error);
    });