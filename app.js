require("dotenv").config();
const express = require("express");
const app = express();
const { dbTesting } = require("./config/database");

const authRouter = require("./routes/authRouter");
const userRouter = require("./routes/userRouter");

app.use(express.json());

dbTesting();

app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);

const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`server Dancing on PORT: ${PORT}`);
});
