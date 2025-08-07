const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
    // --- Step 1: Serve the HTML page ---
    if (req.url === '/') {
        const htmlPath = path.join(__dirname, 'index.html');
        fs.readFile(htmlPath, (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error loading index.html');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        });
    } 
    
    // --- Step 2: Serve the video file ---
    else if (req.url === '/video') {
        const videoPath = path.join(__dirname, 'GydeVoice.mp4');
        const stat = fs.statSync(videoPath);
        const fileSize = stat.size;
        const range = req.headers.range;

        // --- Step 3: Handle the range request ---
        if (range) {
            // Parse the range header (e.g., "bytes=0-1023")
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            // The end might be empty, so we calculate it
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            
            // Determine the size of the chunk to send
            const chunksize = (end - start) + 1;

            // Create a read stream for the requested chunk
            const file = fs.createReadStream(videoPath, { start, end });
            
            // --- Step 4: Set the response headers ---
            const head = {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': 'video/mp4',
            };

            // Send a 206 "Partial Content" status code
            res.writeHead(206, head);
            
            // Pipe the video chunk to the response
            file.pipe(res);
        } else {
            // If no range header, send the basic headers
            const head = {
                'Content-Length': fileSize,
                'Content-Type': 'video/mp4',
            };
            res.writeHead(200, head);
            // This part is less common for video but good for a full download
            fs.createReadStream(videoPath).pipe(res);
        }
    } else {
        // Handle 404 Not Found for any other requests
        res.writeHead(404);
        res.end();
    }
});

const port = 8000;
server.listen(port, () => {
    console.log(`Server is listening on http://localhost:${port}`);
});
