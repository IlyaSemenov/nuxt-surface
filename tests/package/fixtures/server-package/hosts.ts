import { defineSurfaceHosts } from "nuxt-surface/hosts"

export const hosts = defineSurfaceHosts({ site: null, docs: "docs" })

export function resolveHost(hostname: string) {
  return hosts.resolve(hostname, "example.com")
}
