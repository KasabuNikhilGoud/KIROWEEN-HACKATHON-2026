# Design — MCP Server
Node + @modelcontextprotocol/sdk. Transports: stdio (local) and Streamable HTTP (hosted on Vercel route /api/mcp).
Each tool validates input with zod, calls Supabase via service key scoped by API key -> project_id.
