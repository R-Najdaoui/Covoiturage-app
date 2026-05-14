const express = require("express");
const app = express();
app.get("/", (req, res) => res.send("Reservation Service"));
app.listen(3000);
