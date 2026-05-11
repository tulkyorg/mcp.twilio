export interface ToolSchema {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties: Record<string, unknown>;
    required: string[];
  };
}

export interface ToolDefinition {
  schema: ToolSchema;
  handle(args: unknown): Promise<unknown>;
}
