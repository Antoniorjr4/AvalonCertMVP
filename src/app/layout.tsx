// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter, Space_Grotesk, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });
const space = Space_Grotesk({
	subsets: ["latin"],
	display: "swap",
	variable: "--font-space",
	weight: ["300", "400", "500", "600", "700"],
});

const playfair = Playfair_Display({
	subsets: ["latin"],
	display: "swap",
	variable: "--playfair",
	weight: ["400", "500", "600", "700", "800", "900"],
	style: ["italic", "normal"],
});

export const metadata: Metadata = {
	title: "Avaloncert - Blockchain Certification",
	description:
		"Avaloncert is a blockchain-based certifying platform ensuring authenticity and security of digital certificates.",
	keywords: [
		"blockchain",
		"certification",
		"digital certificates",
		"authenticity",
		"security",
	],
	authors: [{ name: "Antonio Rufino", url: "https://certusx.org/" }],
	openGraph: {
		title: "Avaloncert - Blockchain Certification",
		description:
			"Blockchain-based digital certification platform ensuring authenticity and security.",
		url: "https://certusx.org/",
		siteName: "Avaloncert",
		images: [
			{
				url: "/images/og_image.png",
				width: 1200,
				height: 630,
				alt: "Avaloncert preview",
			},
		],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "Avaloncert - Blockchain Certification",
		description:
			"Avaloncert is a blockchain-based certifying platform ensuring authenticity and security of digital certificates.",
		images: ["/images/og_image.png"],
	},
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang='pt-BR'>
			<body
				className={`${space.variable} ${playfair.variable} ${inter.className} antialiased`}>
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
