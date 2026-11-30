"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/** Tabela com paginação no servidor: a página fica na URL (?pagina=N), junto com os filtros. */
export function DataTable<T>({
  colunas,
  dados,
  total,
  pagina,
  porPagina,
  vazio = "Nada encontrado.",
}: {
  colunas: ColumnDef<T, unknown>[];
  dados: T[];
  total: number;
  pagina: number;
  porPagina: number;
  vazio?: string;
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  // eslint-disable-next-line react-hooks/incompatible-library
  const tabela = useReactTable({ data: dados, columns: colunas, getCoreRowModel: getCoreRowModel(), manualPagination: true });
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  const link = (p: number) => {
    const q = new URLSearchParams(params.toString());
    q.set("pagina", String(p));
    return `${pathname}?${q.toString()}`;
  };

  return (
    <div className="grid gap-2">
      <div className="overflow-x-auto rounded-lg border bg-card">
        <Table>
          <TableHeader>
            {tabela.getHeaderGroups().map((g) => (
              <TableRow key={g.id}>
                {g.headers.map((h) => (
                  <TableHead key={h.id} className="whitespace-nowrap">
                    {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {tabela.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colunas.length} className="h-24 text-center text-muted-foreground">
                  {vazio}
                </TableCell>
              </TableRow>
            ) : (
              tabela.getRowModel().rows.map((r) => (
                <TableRow key={r.id}>
                  {r.getVisibleCells().map((c) => (
                    <TableCell key={c.id} className="align-top">
                      {flexRender(c.column.columnDef.cell, c.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span data-testid="total-registros">
          {total} registro{total === 1 ? "" : "s"}
        </span>
        <div className="flex items-center gap-2">
          <span>
            Página {pagina} de {paginas}
          </span>
          <Button variant="outline" size="icon" asChild={pagina > 1} disabled={pagina <= 1} aria-label="Página anterior">
            {pagina > 1 ? (
              <Link href={link(pagina - 1)}>
                <ChevronLeft />
              </Link>
            ) : (
              <ChevronLeft />
            )}
          </Button>
          <Button variant="outline" size="icon" asChild={pagina < paginas} disabled={pagina >= paginas} aria-label="Próxima página">
            {pagina < paginas ? (
              <Link href={link(pagina + 1)}>
                <ChevronRight />
              </Link>
            ) : (
              <ChevronRight />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
