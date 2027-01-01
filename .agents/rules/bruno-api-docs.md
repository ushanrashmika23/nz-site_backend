# Bruno API Collection Rule

Every API endpoint in `nx-site_backend` MUST have a corresponding Bruno (`.bru`) request file inside `bruno/`.

## Requirements

1. **1-to-1 Endpoint Coverage:** Whenever an endpoint is added, renamed, or modified in `src/routes/` or `src/controllers/`, you MUST create or update its `.bru` file in `bruno/<resource>/<action>.bru` in the same commit.
2. **Environment Variables:** Always use `{{baseUrl}}` (defined in `bruno/environments/local.bru` as `http://localhost:4000`) — never hardcode hostnames or ports.
3. **Request Structure:**
   - Include `meta { name, type: http, seq }`.
   - Include the HTTP method block (`get`, `post`, `patch`, `put`, `delete`) with `url`, `body` (`json` / `multipartForm` / `none`), and `auth: inherit`.
   - Include realistic example JSON payloads matching the controller's Zod schema.
   - Include path/query params placeholders (`:id` or `params:path` / `params:query`) where applicable.
4. **Cleanup:** When an endpoint is removed, delete its `.bru` file in the same commit.
