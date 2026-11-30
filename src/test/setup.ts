import { config } from "dotenv";

// Testes de integração usam um banco separado (DATABASE_URL_TEST) para não sujar o de desenvolvimento.
config();
if (process.env.DATABASE_URL_TEST) process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;
