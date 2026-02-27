"use client";

import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, LogOut, LayoutDashboard } from "lucide-react";

export function AppHeader({ user }: { user: { email: string; name: string } }) {
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/dashboard">
            <Image
              src="/logo.png"
              alt="ColorMoments"
              width={140}
              height={32}
              priority
            />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard" className="gap-2">
                <LayoutDashboard className="h-4 w-4" />
                Meus Desenhos
              </Link>
            </Button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            asChild
            className="gradient-brand border-0 text-white shadow-md shadow-brand-blue/20 hover:shadow-lg transition-all"
          >
            <Link href="/create" className="gap-2">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Criar Desenho</span>
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-9 w-9 rounded-full"
              >
                <Avatar className="h-9 w-9 ring-2 ring-brand-blue/20">
                  <AvatarFallback className="bg-gradient-to-br from-brand-blue to-brand-purple text-white text-xs font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-3 py-2">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="md:hidden">
                <Link href="/dashboard" className="gap-2 cursor-pointer">
                  <LayoutDashboard className="h-4 w-4" />
                  Meus Desenhos
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="md:hidden" />
              <DropdownMenuItem
                onClick={() => signOut()}
                className="gap-2 text-red-600 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
