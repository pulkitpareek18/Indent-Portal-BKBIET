import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import routes from "./Routes/index.js";
dotenv.config();

export const app = express();

app.use(cors());
const corsOptions = {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", routes);
app.get("/health",(req,res)=>{
    res.status(200).json({status:"OK"});
})