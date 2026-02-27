"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Trash2, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export function DeleteButton({ pageId }: { pageId: string }) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("coloring_pages")
      .delete()
      .eq("id", pageId);

    if (error) {
      toast.error("Erro ao excluir o desenho.");
      setLoading(false);
      return;
    }

    toast.success("Desenho excluído com sucesso.");
    setOpen(false);
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          variant="outline"
          className="rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
        >
          <Trash2 className="mr-2 h-5 w-5" />
          Excluir
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 mb-2">
            <AlertTriangle className="h-7 w-7 text-red-500" />
          </div>
          <DialogTitle className="text-center text-xl">
            Excluir desenho?
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            Essa ação não pode ser desfeita. O desenho e a foto original serão
            removidos permanentemente.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-3 sm:justify-center mt-2">
          <DialogClose asChild>
            <Button variant="outline" className="rounded-xl flex-1">
              Cancelar
            </Button>
          </DialogClose>
          <Button
            onClick={handleDelete}
            disabled={loading}
            className="rounded-xl flex-1 bg-red-600 hover:bg-red-700 text-white"
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="mr-2 h-4 w-4" />
            )}
            Excluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
