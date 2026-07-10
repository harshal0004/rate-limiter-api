import express from "express";
import routes from "./routes/index.js"

const app=express();

//global middleware to parse raw body
app.use(express.json());
app.use(routes);

export default app;

