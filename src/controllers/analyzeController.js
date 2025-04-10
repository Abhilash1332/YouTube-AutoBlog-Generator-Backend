const { spawn } = require('child_process');
const path = require('path');

exports.analyzeVideo = (req, res) => {
    const videoUrl = req.body.url;

    const pythonPath = path.join(__dirname, '..', '..', 'venv', 'bin', 'python');
    const scriptPath = path.join(__dirname, '..', 'python-scripts', 'analyze_video.py');

    const python = spawn(pythonPath, [scriptPath, videoUrl]);

    let output = '';
    let errorOutput = '';

    python.stdout.on('data', (data) => {
        output += data.toString();
    });

    python.stderr.on('data', (data) => {
        errorOutput += data.toString();
    });

    python.on('close', (code) => {
        if (code === 0) {
            try {
                const json = JSON.parse(output);
                res.status(200).json(json);
            } catch (parseErr) {
                res.status(500).json({ error: 'Failed to parse Python response', details: parseErr.message });
            }
        } else {
            res.status(500).json({ error: 'Python script failed', details: errorOutput });
        }
    });
};
