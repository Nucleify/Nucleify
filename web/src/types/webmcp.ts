export interface WebMcpTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  execute: (input: Record<string, unknown>) => Promise<string>
}

export interface ModelContextLike {
  registerTool?: (tool: WebMcpTool) => void
}
