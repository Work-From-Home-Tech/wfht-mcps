const { spawn } = require('child_process');
const { randomUUID } = require('node:crypto');

// Spawn the MCP server
const serverProcess = spawn('/opt/homebrew/bin/node', ['dist/index.js'], {
  stdio: ['pipe', 'pipe', 'pipe', 'ipc']
});

console.log('MCP Server started. Testing with sample markdown...');

let isInitialized = false;
let requestId = 1;

// Handle process termination
process.on('SIGINT', () => {
  console.log('Shutting down...');
  serverProcess.kill();
  process.exit(0);
});

// Listen for server output
serverProcess.stdout.on('data', (data) => {
  console.log('STDOUT:', data.toString());
});

serverProcess.stderr.on('data', (data) => {
  console.error('STDERR:', data.toString());
});

// Handle server responses
serverProcess.stdout.on('data', (data) => {
  const lines = data.toString().trim().split('\n');
  for (const line of lines) {
    if (line.trim()) {
      try {
        const response = JSON.parse(line);
        console.log('Received response:', JSON.stringify(response, null, 2));
        
        // Handle initialization response
        if (response.id === 1 && response.result) {
          console.log('Server initialized successfully!');
          isInitialized = true;
          
          // Send a tool call to convert markdown to PDF
          const toolRequest = {
            jsonrpc: "2.0",
            id: ++requestId,
            method: "tools/call",
            params: {
              name: "convert_markdown_to_pdf",
              arguments: {
                markdownContent: "# Test Document\n\nThis is a test of the markdown to PDF converter.\n\n## Features\n- Converts markdown to PDF\n- Simple and fast\n\n```javascript\nconsole.log('Hello from code block!');\n```",
                outputPath: "test-output.pdf"
              }
            }
          };
          
          console.log('Sending tool request:', JSON.stringify(toolRequest, null, 2));
          serverProcess.stdin.write(JSON.stringify(toolRequest) + '\n');
        }
        
        // Handle tool response
        if (response.id === 2) {
          if (response.result) {
            console.log('Tool executed successfully!');
            console.log('Result:', response.result);
          } else if (response.error) {
            console.error('Tool execution failed:', response.error);
          }
        }
      } catch (e) {
        console.log('Error parsing JSON:', e.message, 'Line:', line);
      }
    }
  }
});

// Send initialization request after a brief delay
setTimeout(() => {
  const initRequest = {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2024-11-05",
      capabilities: {
        roots: {
          listChanged: true
        },
        sampling: {}
      },
      clientInfo: {
        name: "test-client",
        version: "1.0.0"
      }
    }
  };

  console.log('Sending initialization request:', JSON.stringify(initRequest, null, 2));
  serverProcess.stdin.write(JSON.stringify(initRequest) + '\n');
}, 1000);

// Handle process exit
serverProcess.on('close', (code) => {
  console.log('Server process exited with code:', code);
});