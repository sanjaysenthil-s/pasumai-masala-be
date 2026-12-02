require("dotenv").config();
const connectDB = require("./config/db");
const PORT = process.env.PORT;
const app = require("./app");

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () =>
      console.log(`server is running in localhost ${PORT}`),
    );
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
