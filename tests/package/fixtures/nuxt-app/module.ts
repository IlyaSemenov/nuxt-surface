import surface, { type ModuleOptions } from "nuxt-surface"

export const options: ModuleOptions = { surfaces: { site: "/" } }

// A type that the declarations of the package cannot resolve becomes `any` and accepts this.
// @ts-expect-error The module is a function.
export const invalid: string = surface
