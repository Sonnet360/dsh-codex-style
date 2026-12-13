// src/host/index.ts
import z from "@deepseek-ai/schemastery";
var Config = z.object({
  language: z.string().default("system").volatile(),
  schemes: z.array(z.string()).default([]).volatile(),
  activeScheme: z.string().default("").volatile()
});
var name = "dsh-codex-style";
function apply(ctx) {
  ctx.inject(["settings"], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber), "codex-style: settings ownership");
  });
}
export {
  Config,
  apply,
  name
};
