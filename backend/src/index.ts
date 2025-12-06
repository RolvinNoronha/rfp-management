import express from "express";
import cors from "cors";
import apiRoutes from "./routes/index.js";
import { PORT } from "./config/env-config.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.use("/api", apiRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
