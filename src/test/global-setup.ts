import { execSync } from "node:child_process";
import { config } from "dotenv";

/** Aplica as migrations no banco de testes antes da suíte. */
export default function setup() {
  config();
  const url = process.env.DATABASE_URL_TEST;
  if (!url) {
    console.warn("[testes] DATABASE_URL_TEST não definido: testes de integração vão falhar.");
    return;
  }
  execSync("npx prisma migrate deploy", { stdio: "inherit", env: { ...process.env, DATABASE_URL: url } });
}
