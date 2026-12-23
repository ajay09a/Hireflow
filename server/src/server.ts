import { env } from "./config/env.js";
import connectDB from "./config/database.js";
import app from "./app.js";

const PORT = env.PORT;

const startServer = async()=>{
    await connectDB();
    app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    });
}

startServer();