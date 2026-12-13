import { createTheme, MantineProvider } from "@mantine/core";
import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Report Score",
  description: "Application de rapport de scores pour les tournois Challonge",
};

const theme = createTheme({
  /** Put your mantine theme override here */
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <MantineProvider theme={theme}>{children}</MantineProvider>
      </body>
    </html>
  );
}
