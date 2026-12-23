// Checks the packed package as consumer projects install it; the `test:package` script builds it first.

import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { readdir } from "node:fs/promises"
import { join } from "node:path"

import { type Consumer, createConsumer } from "npm-consumer"

const fixtures = join(import.meta.dirname, "fixtures")

describe("Nuxt app", () => {
  let consumer: Consumer

  beforeAll(async () => {
    consumer = await createConsumer({
      fixtures: join(fixtures, "nuxt-app"),
      dependencies: ["nuxt"],
    })
  }, 60_000)

  afterAll(() => consumer?.dispose())

  test("prepares with the module", async () => {
    await consumer.run("nuxt", ["prepare"])
    const templates = await readdir(join(consumer.dir, ".nuxt/surface"))
    expect(templates).toEqual(expect.arrayContaining(["client.js", "surfaces.mjs", "testing.js"]))
  }, 60_000)

  // Many packages that the types of Nuxt import have errors of their own.
  test(
    "type-checks the use of the module",
    () =>
      consumer.checkTypes({
        include: ["module.ts"],
        compilerOptions: { skipLibCheck: true },
      }),
    60_000,
  )
})

describe("server package without Nuxt", () => {
  let consumer: Consumer

  beforeAll(async () => {
    // The installation finds what linked dependencies hide: a dependency that brings Nuxt or anything else along.
    consumer = await createConsumer({
      fixtures: join(fixtures, "server-package"),
      install: ["npm", "install", "--ignore-scripts", "--no-audit", "--no-fund"],
    })
  }, 60_000)

  afterAll(() => consumer?.dispose())

  test("installs no other packages", async () => {
    const installed = await readdir(join(consumer.dir, "node_modules"))
    expect(installed.filter(name => !name.startsWith("."))).toEqual(["nuxt-surface"])
  })

  test(
    "emits declarations of the hosts and type-checks them",
    () => consumer.checkDeclarations(),
    60_000,
  )

  test("runs on Node.js", async () => {
    const { stdout } = await consumer.run("node", ["main.ts"])
    expect(JSON.parse(stdout) as unknown).toEqual({
      url: "https://docs.example.com/",
      host: { surface: "docs" },
    })
  })
})
