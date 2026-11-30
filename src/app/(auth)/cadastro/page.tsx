import type { Metadata } from "next";
import { FormCadastroEmpresa } from "./FormCadastroEmpresa";

export const metadata: Metadata = { title: "Criar conta · NT CRM" };

export default function CadastroPage() {
  return <FormCadastroEmpresa />;
}
