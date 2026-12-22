// Pages API routes run under Node, outside React Server Components.
// The Node built-in also prevents this dependency graph from bundling for the web.
import { versions } from "node:process"

if (typeof window !== "undefined" || !versions.node) {
  throw new Error("Staff services require the Node server runtime")
}
