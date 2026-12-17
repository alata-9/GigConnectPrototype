const files = import.meta.glob("./assets/0[12]-*/*.svg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
export const A = (path: string) => files[`./assets${path}`] ?? "";
