import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { ColoringPage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Palette,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .single();

  const { data: pages } = await supabase
    .from("coloring_pages")
    .select("*")
    .eq("user_id", user.id)
    .neq("status", "failed")
    .order("created_at", { ascending: false });

  const coloringPages = (pages ?? []) as ColoringPage[];
  const firstName =
    profile?.display_name?.split(" ")[0] ??
    user.email?.split("@")[0] ??
    "Artista";

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">
            Olá, {firstName}!
          </h1>
          <p className="mt-1 text-muted-foreground">
            {coloringPages.length === 0
              ? "Crie seu primeiro desenho para colorir."
              : `Você tem ${coloringPages.length} desenho${coloringPages.length > 1 ? "s" : ""} na sua galeria.`}
          </p>
        </div>
        <Button
          asChild
          size="lg"
          className="gradient-brand border-0 text-white shadow-lg shadow-brand-blue/25 hover:shadow-xl transition-all rounded-xl"
        >
          <Link href="/create" className="gap-2">
            <Plus className="h-5 w-5" />
            Criar Novo Desenho
          </Link>
        </Button>
      </div>

      {/* Gallery */}
      {coloringPages.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-gray-200 bg-white py-20 px-8 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-blue/10 to-brand-purple/10">
            <Palette className="h-10 w-10 text-brand-purple" />
          </div>
          <h2 className="mt-6 font-display text-2xl font-semibold">
            Sua galeria está vazia
          </h2>
          <p className="mt-2 max-w-md text-muted-foreground">
            Envie uma foto e nossa IA vai transformá-la em um lindo desenho para
            colorir. É rápido e divertido!
          </p>
          <Button
            asChild
            size="lg"
            className="mt-8 gradient-brand border-0 text-white shadow-lg rounded-xl"
          >
            <Link href="/create" className="gap-2">
              <Sparkles className="h-5 w-5" />
              Criar Meu Primeiro Desenho
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {coloringPages.map((page) => (
            <Link
              key={page.id}
              href={`/gallery/${page.id}`}
              className="group relative overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-gray-100 hover:shadow-xl hover:ring-brand-blue/20 transition-all duration-300"
            >
              <div className="relative aspect-square overflow-hidden bg-gray-50">
                {page.status === "done" && page.coloring_url ? (
                  <Image
                    src={page.coloring_url}
                    alt={page.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    {page.status === "processing" ? (
                      <div className="text-center">
                        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-brand-blue/20 border-t-brand-blue" />
                        <p className="mt-3 text-sm text-muted-foreground">
                          Processando...
                        </p>
                      </div>
                    ) : (
                      <AlertCircle className="h-12 w-12 text-red-300" />
                    )}
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold truncate pr-2">{page.title}</h3>
                  <StatusBadge status={page.status} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(page.created_at).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "done") {
    return (
      <Badge
        variant="secondary"
        className="bg-green-50 text-green-700 border-green-200 gap-1"
      >
        <CheckCircle2 className="h-3 w-3" />
        Pronto
      </Badge>
    );
  }
  if (status === "processing") {
    return (
      <Badge
        variant="secondary"
        className="bg-blue-50 text-blue-700 border-blue-200 gap-1"
      >
        <Clock className="h-3 w-3 animate-spin" />
        Criando
      </Badge>
    );
  }
  return (
    <Badge
      variant="secondary"
      className="bg-red-50 text-red-700 border-red-200 gap-1"
    >
      <AlertCircle className="h-3 w-3" />
      Erro
    </Badge>
  );
}
