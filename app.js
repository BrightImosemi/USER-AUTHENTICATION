require("dotenv").config();
const express = require("express");
const app = express();
const joi=require ("joi");
const { dbTesting } = require("./config/database");
const createUserValidation= require('./middleware/userValidation')

app.use(express.json())

dbTesting();

const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`server Dancing on PORT: ${process.env.PORT}`);
});

