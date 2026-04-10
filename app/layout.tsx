import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Image Cropper',
  description: 'A simple image cropper application',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
