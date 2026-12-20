const express = require("express");
const app = express();
const port = 3000;
const path = require("path");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.listen(port, () => console.log("server is listening on port."));
app.get("/teacher", (req, res) => {
    res.render("home");
});
app.get("/show/:id", (req, res) => {
    res.render("show");
});