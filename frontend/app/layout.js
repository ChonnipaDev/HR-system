import "./globals.css";

export const metadata = {
  title: "HR System",
  description: "ระบบจัดการฟอร์ม HR",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{
          __html: `(function(){try{var t=localStorage.getItem("theme");if(t==="bright")document.documentElement.classList.add("bright-mode")}catch(e){}})()`
        }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
