import { ensureSchema } from "./index";

ensureSchema()
  .then(() => {
    console.log("[afterhours-api] schema ready");
    process.exit(0);
  })
  .catch((error) => {
    console.error("[afterhours-api] schema failed", error);
    process.exit(1);
  });
