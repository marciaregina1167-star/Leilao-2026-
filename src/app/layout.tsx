import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Auto Landrini | Leilões de Elite",
  description: "Plataforma premium de leilões de veículos recuperados e frotas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased selection:bg-green-100 selection:text-green-700">
        <div className="flex flex-col min-h-screen">
          <Header />
          <main className="flex-grow w-full">
            {/* O children agora controla seu próprio espaçamento interno para ser mais flexível */}
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
