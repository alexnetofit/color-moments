"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Camera,
  Sparkles,
  Printer,
  ArrowRight,
  Palette,
  Heart,
  Star,
  ImageIcon,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.15 } },
};

function FloatingShape({
  className,
  delay = 0,
}: {
  className: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={`absolute rounded-full opacity-40 blur-sm ${className}`}
      animate={{ y: [-12, 12, -12], rotate: [0, 5, -5, 0] }}
      transition={{
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    />
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden">
      {/* Header */}
      <header className="fixed top-0 z-50 w-full backdrop-blur-md bg-white/70 border-b border-white/20">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="ColorMoments" width={160} height={36} priority />
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#como-funciona" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Como Funciona
            </a>
            <a href="#recursos" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Recursos
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/login">Entrar</Link>
            </Button>
            <Button asChild className="gradient-brand border-0 text-white shadow-lg shadow-brand-blue/25 hover:shadow-xl hover:shadow-brand-blue/30 transition-all">
              <Link href="/signup">
                Criar Conta
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative gradient-hero pt-32 pb-20 sm:pt-40 sm:pb-32">
        <FloatingShape className="h-20 w-20 bg-brand-blue left-[10%] top-[20%]" delay={0} />
        <FloatingShape className="h-14 w-14 bg-brand-pink right-[15%] top-[15%]" delay={1} />
        <FloatingShape className="h-16 w-16 bg-brand-purple left-[70%] top-[60%]" delay={2} />
        <FloatingShape className="h-10 w-10 bg-brand-yellow left-[20%] bottom-[15%]" delay={0.5} />
        <FloatingShape className="h-12 w-12 bg-brand-pink right-[25%] bottom-[20%]" delay={1.5} />

        <motion.div
          className="relative z-10 mx-auto max-w-5xl px-4 text-center"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.div variants={fadeIn} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-medium text-brand-purple shadow-sm backdrop-blur-sm mb-6">
              <Sparkles className="h-4 w-4 text-brand-yellow" />
              Powered by Inteligência Artificial
            </span>
          </motion.div>

          <motion.h1
            className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
            variants={fadeIn}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Transforme{" "}
            <span className="gradient-brand-text">momentos reais</span>
            <br />
            em arte para colorir
          </motion.h1>

          <motion.p
            className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl"
            variants={fadeIn}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Envie fotos da sua família e deixe nossa IA criar lindas páginas de
            colorir personalizadas. Imprima e divirta-se com as crianças!
          </motion.p>

          <motion.div
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
            variants={fadeIn}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Button
              size="lg"
              asChild
              className="gradient-brand border-0 text-white text-lg px-8 py-6 rounded-full shadow-xl shadow-brand-blue/30 hover:shadow-2xl hover:shadow-brand-blue/40 hover:scale-105 transition-all"
            >
              <Link href="/signup">
                Começar Agora — É Grátis
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="text-lg px-8 py-6 rounded-full bg-white/60 backdrop-blur-sm hover:bg-white/80 transition-all"
            >
              <a href="#como-funciona">Como Funciona</a>
            </Button>
          </motion.div>

          {/* Demo Mockup */}
          <motion.div
            className="relative mx-auto mt-16 max-w-3xl"
            variants={fadeIn}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <div className="rounded-2xl bg-white p-4 shadow-2xl shadow-brand-purple/10 ring-1 ring-black/5">
              <div className="grid grid-cols-2 gap-4">
                <div className="relative aspect-square rounded-xl bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex flex-col items-center justify-center p-6">
                  <Camera className="h-16 w-16 text-brand-blue mb-3" />
                  <span className="text-sm font-medium text-muted-foreground">
                    Sua Foto Original
                  </span>
                </div>
                <div className="relative aspect-square rounded-xl bg-white border-2 border-dashed border-gray-200 flex flex-col items-center justify-center p-6">
                  <Palette className="h-16 w-16 text-brand-purple mb-3" />
                  <span className="text-sm font-medium text-muted-foreground">
                    Desenho para Colorir
                  </span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-center gap-2">
                <motion.div
                  className="h-2 w-2 rounded-full bg-brand-blue"
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
                />
                <motion.div
                  className="h-2 w-2 rounded-full bg-brand-purple"
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                />
                <motion.div
                  className="h-2 w-2 rounded-full bg-brand-pink"
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Como Funciona */}
      <section id="como-funciona" className="py-20 sm:py-28 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
          >
            <motion.h2
              className="font-display text-3xl font-bold sm:text-4xl md:text-5xl"
              variants={fadeIn}
              transition={{ duration: 0.6 }}
            >
              Simples como{" "}
              <span className="gradient-brand-text">1, 2, 3</span>
            </motion.h2>
            <motion.p
              className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground"
              variants={fadeIn}
              transition={{ duration: 0.6 }}
            >
              Em poucos cliques, transforme qualquer foto em um desenho incrível
              para colorir.
            </motion.p>
          </motion.div>

          <motion.div
            className="mt-16 grid gap-8 sm:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
          >
            {[
              {
                step: "1",
                icon: Camera,
                color: "text-brand-blue",
                bg: "bg-blue-50",
                title: "Envie sua Foto",
                desc: "Escolha qualquer foto da sua família, do pet, das férias, de qualquer momento especial.",
              },
              {
                step: "2",
                icon: Sparkles,
                color: "text-brand-purple",
                bg: "bg-purple-50",
                title: "A IA Transforma",
                desc: "Nossa inteligência artificial converte a foto em um lindo desenho com linhas para colorir.",
              },
              {
                step: "3",
                icon: Printer,
                color: "text-brand-pink",
                bg: "bg-pink-50",
                title: "Imprima e Colora",
                desc: "Baixe a imagem, imprima em casa e divirta-se colorindo com toda a família!",
              },
            ].map((item) => (
              <motion.div
                key={item.step}
                className="group relative rounded-2xl bg-white p-8 shadow-lg shadow-gray-100 ring-1 ring-gray-100 hover:shadow-xl hover:ring-brand-blue/20 transition-all duration-300"
                variants={fadeIn}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${item.bg} group-hover:scale-110 transition-transform`}>
                    <item.icon className={`h-7 w-7 ${item.color}`} />
                  </div>
                  <span className="text-5xl font-bold text-gray-100 font-display group-hover:text-brand-blue/20 transition-colors">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-xl font-semibold font-display">{item.title}</h3>
                <p className="mt-2 text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Recursos */}
      <section id="recursos" className="py-20 sm:py-28 gradient-hero">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
          >
            <motion.h2
              className="font-display text-3xl font-bold sm:text-4xl md:text-5xl"
              variants={fadeIn}
              transition={{ duration: 0.6 }}
            >
              Por que as famílias{" "}
              <span className="gradient-brand-text">adoram</span>
            </motion.h2>
          </motion.div>

          <motion.div
            className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
          >
            {[
              {
                icon: Heart,
                title: "Personalizado",
                desc: "Desenhos únicos feitos a partir das suas próprias fotos.",
              },
              {
                icon: Star,
                title: "Alta Qualidade",
                desc: "Linhas limpas e bem definidas, perfeitas para colorir.",
              },
              {
                icon: ImageIcon,
                title: "Galeria Salva",
                desc: "Todos os seus desenhos salvos na nuvem para acessar quando quiser.",
              },
              {
                icon: Download,
                title: "Download Fácil",
                desc: "Baixe em alta resolução e imprima quantas vezes quiser.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                className="rounded-2xl bg-white/70 backdrop-blur-sm p-6 shadow-sm ring-1 ring-white/50 hover:bg-white hover:shadow-md transition-all"
                variants={fadeIn}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue/10 to-brand-purple/10">
                  <item.icon className="h-6 w-6 text-brand-purple" />
                </div>
                <h3 className="mt-4 text-lg font-semibold font-display">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28 bg-white">
        <motion.div
          className="mx-auto max-w-4xl px-4 text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={stagger}
        >
          <motion.div
            className="rounded-3xl gradient-brand p-12 sm:p-16 shadow-2xl shadow-brand-purple/20"
            variants={fadeIn}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl md:text-5xl">
              Pronto para criar momentos <br className="hidden sm:inline" />
              mágicos em família?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">
              Comece agora e transforme suas fotos favoritas em desenhos
              incríveis para colorir.
            </p>
            <Button
              size="lg"
              asChild
              className="mt-8 bg-white text-brand-purple text-lg px-10 py-6 rounded-full shadow-xl hover:bg-white/90 hover:scale-105 transition-all"
            >
              <Link href="/signup">
                Criar Minha Conta Grátis
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </motion.div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50/50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2">
              <Image src="/logo.png" alt="ColorMoments" width={130} height={30} />
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} ColorMoments. Feito com{" "}
              <Heart className="inline h-3.5 w-3.5 text-brand-pink fill-brand-pink" />{" "}
              para famílias.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
