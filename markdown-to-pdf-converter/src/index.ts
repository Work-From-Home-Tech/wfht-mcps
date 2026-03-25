import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as z from "zod/v4";
import { mdToPdf } from "md-to-pdf";
import * as fs from "fs";
import * as path from "path";

// Create MCP server
const server = new McpServer({
  name: "markdown-to-pdf-converter",
  version: "1.0.0"
});

// Register the markdown to PDF conversion tool
server.registerTool(
  "convert_markdown_to_pdf",
  {
    description: "Convert markdown content to PDF document",
    inputSchema: z.object({
      markdownContent: z.string().describe("Markdown content to convert to PDF"),
      outputPath: z.string().optional().describe("Optional output file path")
    })
  },
  async ({ markdownContent, outputPath }) => {
    try {
      // Set default output path if not provided
      const finalOutputPath = outputPath || path.join(process.cwd(), `markdown-${Date.now()}.pdf`);
      
      // Generate PDF from markdown with --no-sandbox for Docker/root environments
      const result = await mdToPdf(
        { content: markdownContent },
        {
          launch_options: {
            args: ['--no-sandbox', '--disable-setuid-sandbox']
          }
        }
      );
      
      // Write PDF to file
      await fs.promises.writeFile(finalOutputPath, result.content);
      
      return {
        content: [
          {
            type: "text",
            text: `PDF successfully generated and saved to: ${finalOutputPath}`
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error converting markdown to PDF: ${error instanceof Error ? error.message : String(error)}`
          }
        ],
        isError: true
      };
    }
  }
);

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Markdown to PDF MCP Server running on stdio...");
  
  // Keep the server running
  process.on("SIGINT", async () => {
    await transport.close();
    process.exit(0);
  });
}

main().catch(err => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
