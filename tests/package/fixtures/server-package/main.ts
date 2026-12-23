import { hosts, resolveHost } from "./hosts.ts"

console.log(
  JSON.stringify({
    url: hosts.getUrl("https://example.com", "docs"),
    host: resolveHost("docs.example.com"),
  }),
)
