const { PythonShell } = require('python-shell');
const path = require('path');

const runAgent = async (query, geography = 'india', timeHorizon = 'mid') => {
  const options = {
    mode: 'text',
    pythonPath: 'python', // Ensure python is in your system PATH
    scriptPath: path.join(__dirname, 'python_engine'),
    args: ['--query', query, '--geography', geography, '--time_horizon', timeHorizon]
  };

  return new Promise((resolve, reject) => {
    PythonShell.run('entry.py', options).then(messages => {
      // messages is an array of strings (stdout lines)
      // We expect the last line to be the JSON result
      if (!messages || messages.length === 0) {
        return reject(new Error('No output from Python script'));
      }
      
      try {
        // Find the line that looks like JSON
        const lastLine = messages[messages.length - 1];
        const result = JSON.parse(lastLine);
        
        if (result.error) {
          reject(new Error(result.error));
        } else {
          resolve(result);
        }
      } catch (e) {
        // Fallback: try to find JSON in other lines or return raw output
        console.error('Failed to parse JSON:', messages);
        reject(new Error('Failed to parse Python output. See logs.'));
      }
    }).catch(err => {
      console.error('Python execution error:', err);
      reject(err);
    });
  });
};

module.exports = {
  runAgent,
};
