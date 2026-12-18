import "./globals.css";

export const metadata = {
  title: "Mini Product Listing",
  description:
    "A simple product listing application built with Next.js, Tailwind CSS, Zustand, and PostgreSQL.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
