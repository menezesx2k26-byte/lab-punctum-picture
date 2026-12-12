import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/unit/collage-frontend.spec.tsx", "tests/unit/public-cinema-frontend.spec.tsx", "tests/unit/public-cinema-shell.spec.tsx", "tests/unit/public-cinema.spec.ts", "tests/unit/shutter-roll.spec.ts"],
    environment: "node",
  },
});
