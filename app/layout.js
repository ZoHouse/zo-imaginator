import './globals.css';
import { Inter } from "next/font/google";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: 'Zo Imaginator',
  description: 'Zo Imaginator — bring-your-own-key creative studio for image, video, 3D, and storytelling. 200+ cloud models via Muapi.ai gateway plus direct Tripo for text-to-3D. Built for the Zo World.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.variable}>{children}</body>
    </html>
  );
}
