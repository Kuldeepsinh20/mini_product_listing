import "./globals.css";

export const metadata = {
  title: "Mini Product Listing",
  description:
    "A polished product listing dashboard built with Next.js, Tailwind CSS, Zustand, and PostgreSQL.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-slate-900 selection:text-white">
        {children}
      </body>
    </html>
  );
}
