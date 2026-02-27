import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import type { ColoringPage } from "@/lib/types";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Download,
  Printer,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { DeleteButton } from "./delete-button";
import { EditTitle } from "./edit-title";

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("coloring_pages")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!data) notFound();
  const page = data as ColoringPage;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para galeria
        </Link>
        <div className="flex items-center gap-2">
          {page.status === "done" ? (
            <Badge className="bg-green-50 text-green-700 border-green-200 gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Pronto
            </Badge>
          ) : page.status === "processing" ? (
            <Badge className="bg-blue-50 text-blue-700 border-blue-200 gap-1">
              <Clock className="h-3 w-3 animate-spin" />
              Processando
            </Badge>
          ) : (
            <Badge className="bg-red-50 text-red-700 border-red-200 gap-1">
              <AlertCircle className="h-3 w-3" />
              Erro
            </Badge>
          )}
        </div>
      </div>

      <div>
        <EditTitle pageId={page.id} currentTitle={page.title} />
        <p className="mt-1 text-sm text-muted-foreground">
          Criado em{" "}
          {new Date(page.created_at).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>

      {page.status === "done" && (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Original */}
            {page.original_url && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Foto Original
                </h2>
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-gray-100">
                  <Image
                    src={page.original_url}
                    alt="Foto original"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-contain"
                    unoptimized
                  />
                </div>
              </div>
            )}

            {/* Coloring */}
            {page.coloring_url && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Desenho para Colorir
                </h2>
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-gray-100">
                  <Image
                    src={page.coloring_url}
                    alt="Desenho para colorir"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-contain"
                    unoptimized
                  />
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            {page.coloring_url && (
              <>
                <Button asChild size="lg" className="gradient-brand border-0 text-white shadow-lg rounded-xl">
                  <a href={page.coloring_url} download={`${page.title}.png`} target="_blank" rel="noopener noreferrer">
                    <Download className="mr-2 h-5 w-5" />
                    Baixar Desenho
                  </a>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-xl"
                  asChild
                >
                  <a href={page.coloring_url} target="_blank" rel="noopener noreferrer">
                    <Printer className="mr-2 h-5 w-5" />
                    Abrir para Imprimir
                  </a>
                </Button>
              </>
            )}
            <DeleteButton pageId={page.id} />
          </div>
        </>
      )}

      {page.status === "processing" && (
        <div className="flex flex-col items-center justify-center rounded-3xl bg-white py-20 shadow-lg ring-1 ring-gray-100">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-brand-blue/20 border-t-brand-blue" />
          <p className="mt-6 font-display text-xl font-semibold">
            Sua IA está desenhando...
          </p>
          <p className="mt-2 text-muted-foreground">
            Isso pode levar até 1 minuto. A página será atualizada
            automaticamente.
          </p>
        </div>
      )}

      {page.status === "failed" && (
        <div className="flex flex-col items-center justify-center rounded-3xl bg-white py-20 shadow-lg ring-1 ring-gray-100">
          <AlertCircle className="h-16 w-16 text-red-300" />
          <p className="mt-6 font-display text-xl font-semibold">
            Ops, algo deu errado
          </p>
          <p className="mt-2 text-muted-foreground">
            Não foi possível gerar o desenho. Tente novamente com outra foto.
          </p>
          <Button asChild className="mt-6 rounded-xl">
            <Link href="/create">Tentar Novamente</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
