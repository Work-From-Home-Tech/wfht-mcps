# Markdown to PDF MCP Server

An MCP (Model Context Protocol) server that converts markdown content to PDF documents for use with AI agents.

## Overview

This MCP server provides a tool for converting markdown content to PDF documents using the `md-to-pdf` library. It follows MCP server patterns and can be used by AI agents to generate PDF documents from markdown text.

## Features

- Converts markdown content to PDF documents
- Supports optional output file path specification
- Uses stdio transport for local communication
- Returns structured responses with success/error information
- Built with TypeScript and follows MCP standards

## Installation

```bash
npm install
```

## Usage

### As an MCP Server

```bash
# Start the server (uses stdio transport by default)
npm start

# Or build and run manually
npm run build
node dist/index.js
```

### Using the MCP Tool

The server exposes a single tool:

**Tool Name**: `convert_markdown_to_pdf`

**Parameters**:
- `markdownContent` (string, required): The markdown content to convert to PDF
- `outputPath` (string, optional): Optional output file path (defaults to current directory with timestamp-based filename)

**Returns**:
- Success: Message indicating PDF was generated and saved to specified path
- Error: Structured error message if conversion fails

## Example Usage

From an AI agent connected to this MCP server:

```
Convert the following markdown to PDF and save it as "document.pdf":

# My Document

This is a test document.

## Features
- Easy markdown to PDF conversion
- Supports code blocks
- Handles lists

```javascript
console.log("Hello World!");
```
```

## Implementation Details

- Built with TypeScript
- Uses `@modelcontextprotocol/sdk` for MCP functionality
- Uses `md-to-pdf` for markdown to PDF conversion
- Uses `zod` for input validation
- Uses stdio transport for local client communication
- Follows MCP server patterns from the ECC skills

## Files

- `src/index.ts` - Main server implementation
- `package.json` - Project dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `test-output.pdf` - Example output from testing

## License

MIT

## MCP Configuration for Agents

To use this MCP server with AI agents that support the Model Context Protocol (like Claude Code), add the following configuration to your agent's MCP settings:

```json
{
  "mcpServers": {
    "markdown-to-pdf-converter": {
      "command": "npm",
      "args": ["start"],
      "env": {}
    }
  }
}
```

or:

```json
{
  "mcpServers": {
    "markdown-to-pdf-converter": {
      "command": "npm",
      "args": ["/absolute/path/to/markdown-to-pdf-converter/dist/index.js"],
      "env": {}
    }
  }
}

```

### Alternative Configuration (Built Version)

If you prefer to use the built version directly:

```json
{
  "mcpServers": {
    "markdown-to-pdf-converter": {
      "command": "node",
      "args": ["dist/index.js"],
      "env": {}
    }
  }
}
```

### Configuration Options

- `command`: The executable to run (`npm` or `node`)
- `args`: Arguments to pass to the command
- `env`: Environment variables (none required for this MCP server)
- The server uses stdio transport for communication

Once configured, agents can invoke the `convert_markdown_to_pdf` tool with:
- `markdownContent` (required): The markdown content to convert
- `outputPath` (optional): Desired output file path
