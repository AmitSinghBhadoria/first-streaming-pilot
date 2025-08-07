const express = require('express');
const path = require('path');
const app = express();
const port = 8000;

// This line tells Express to serve any file from the current directory
app.use(express.static(path.join(__dirname, '')));

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
