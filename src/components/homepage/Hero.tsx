"use client";
import Image from "next/image";
import React from "react";
import { Button } from "@/components/ui/Button";
import { motion } from "motion/react";
import Link from "next/link";

const Hero = () => {
	return (
		<div
			className='w-screen min-h-screen flex items-center justify-center md:justify-between text-center md:text-left px-[20px] md:px-[50px] lg:px-[86px] relative'
			style={{ background: "var(--background-linear)" }}>
			<motion.div
				className='light1 absolute h-[70vh] w-12 bg-gray-100 select-none pointer-events-none -top-2 -left-24 -rotate-45 origin-top blur-3xl opacity-20'
				initial={{ opacity: 0 }}
				animate={{ opacity: 0.2 }}
				transition={{ duration: 1, delay: 1 }}></motion.div>
			<motion.div
				className='light2 absolute h-[70vh] w-12 bg-gray-100 select-none pointer-events-none -top-7 -left-5 -rotate-45 origin-top blur-3xl opacity-20'
				initial={{ opacity: 0 }}
				animate={{ opacity: 0.2 }}
				transition={{ duration: 1, delay: 1 }}></motion.div>
			<div className='flex flex-col gap-1'>
				<motion.h1
					className='text-5xl font-bold space'
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.8, ease: "easeOut" }}>
					The Future of <br /> Digital Certification
				</motion.h1>
				<motion.p
					className='text-lg text-secondary font-normal'
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}>
					Blockchain, AI, and Security in One Platform
				</motion.p>
				<div className='flex gap-2 mt-5 justify-center md:justify-start'>
					<Link href='/dashboard'>
						<Button
							variant='Purple'
							className='py-2 px-3 text-sm font-normal tracking-wide'
							animate>
							Get your certificate
						</Button>
					</Link>
					<Link href='/blogs/'>
						<Button
							variant='White'
							className='py-2 px-3 text-sm font-normal tracking-wide'
							animate>
							Learn More
						</Button>
					</Link>
				</div>
			</div>
			<div className='hidden md:block w-[30vw] relative h-[60vh] z-20 before:top-1/2 before:left-1/2 before:blur-3xl before:-translate-x-[50%] before:-translate-y-[50%] before:h-1/2 before:w-1/2 before:bg-gray-400 before:opacity-40 before:absolute'>
				<Image src='/images/globe.svg' alt='Dotted globe' fill />
			</div>
		</div>
	);
};

export default Hero;
