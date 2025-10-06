import "./globals.css";
import PropTypes from "prop-types";
import Background from "./Background";
import Navbar from "./Navbar";
import UserMenu from "./UserMenu";
import Script from "next/script";

export const metadata = {
  title: "GenAI",
  description: "A Next.js project",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js" strategy="beforeInteractive" />
        <Script src="https://cdn.jsdelivr.net/npm/vanta@latest/dist/vanta.waves.min.js" strategy="beforeInteractive" />
      </head>
      <body>
        <Background />
        <Navbar />
        <UserMenu />
        {children}
      </body>
    </html>
  );
}

RootLayout.propTypes = {
  children: PropTypes.node.isRequired,
};
