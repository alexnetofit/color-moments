"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Upload,
  X,
  Sparkles,
  Loader2,
  ImageIcon,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function CreatePage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback((f: File) => {
    if (!f.type.startsWith("image/")) {
      toast.error("Por favor, envie apenas imagens.");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 10MB.");
      return;
    }
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("title", title || "Sem título");

      const res = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erro ao gerar o desenho.");
      }

      const data = await res.json();
      toast.success("Desenho criado com sucesso!");
      router.push(`/gallery/${data.id}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao gerar o desenho."
      );
      setLoading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para galeria
        </Link>
        <h1 className="font-display text-3xl font-bold">Criar Novo Desenho</h1>
        <p className="mt-1 text-muted-foreground">
          Envie uma foto e nossa IA vai transformá-la em um desenho para colorir.
        </p>
      </div>

      <Card className="border-0 shadow-xl shadow-brand-purple/5 bg-white">
        <CardContent className="pt-6 space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Nome do Desenho (opcional)</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Família na praia, Aniversário da Luísa..."
              className="h-12 bg-gray-50/50"
            />
          </div>

          {/* Upload Zone */}
          {!preview ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => {
                const input = document.createElement("input");
                input.type = "file";
                input.accept = "image/*";
                input.onchange = (e) => {
                  const f = (e.target as HTMLInputElement).files?.[0];
                  if (f) handleFile(f);
                };
                input.click();
              }}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-200 ${
                dragOver
                  ? "border-brand-blue bg-brand-blue/5 scale-[1.02]"
                  : "border-gray-200 bg-gray-50/50 hover:border-brand-blue/50 hover:bg-brand-blue/5"
              }`}
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-blue/10 to-brand-purple/10">
                <Upload className="h-8 w-8 text-brand-purple" />
              </div>
              <p className="mt-4 font-semibold">
                Arraste uma foto aqui ou clique para selecionar
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                PNG, JPG ou WEBP — até 10MB
              </p>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden bg-gray-50 ring-1 ring-gray-100">
              <div className="relative aspect-video">
                <Image
                  src={preview}
                  alt="Preview"
                  fill
                  className="object-contain"
                />
              </div>
              <button
                onClick={clearFile}
                className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-sm px-3 py-1.5 text-sm shadow-sm">
                <ImageIcon className="h-4 w-4 text-brand-blue" />
                {file?.name}
              </div>
            </div>
          )}

          {/* Submit */}
          <Button
            onClick={handleSubmit}
            disabled={!file || loading}
            size="lg"
            className="w-full h-14 text-lg gradient-brand border-0 text-white shadow-lg shadow-brand-blue/25 hover:shadow-xl hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 transition-all rounded-xl"
          >
            {loading ? (
              <span className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin" />
                Transformando com IA... pode levar até 1 minuto
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Transformar em Desenho
              </span>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
