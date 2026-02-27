"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";

export function EditTitle({
  pageId,
  currentTitle,
}: {
  pageId: string;
  currentTitle: string;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(currentTitle);
  const router = useRouter();

  async function handleSave() {
    const trimmed = title.trim();
    if (!trimmed || trimmed === currentTitle) {
      setTitle(currentTitle);
      setEditing(false);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase
      .from("coloring_pages")
      .update({ title: trimmed })
      .eq("id", pageId);

    if (error) {
      toast.error("Erro ao atualizar o título.");
      return;
    }

    toast.success("Título atualizado!");
    setEditing(false);
    router.refresh();
  }

  if (!editing) {
    return (
      <div className="flex items-center gap-2 group">
        <h1 className="font-display text-3xl font-bold">{currentTitle}</h1>
        <button
          onClick={() => setEditing(true)}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-gray-100"
        >
          <Pencil className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="font-display text-2xl font-bold h-12 max-w-md"
        autoFocus
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSave();
          if (e.key === "Escape") {
            setTitle(currentTitle);
            setEditing(false);
          }
        }}
      />
      <Button size="icon" variant="ghost" onClick={handleSave} className="text-green-600 hover:text-green-700 hover:bg-green-50">
        <Check className="h-5 w-5" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        onClick={() => {
          setTitle(currentTitle);
          setEditing(false);
        }}
        className="text-red-500 hover:text-red-600 hover:bg-red-50"
      >
        <X className="h-5 w-5" />
      </Button>
    </div>
  );
}
