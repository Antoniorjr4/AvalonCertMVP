"use client";
import React from "react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

const Features = () => {
	return (
		<div className='min-h-screen w-screen flex flex-col gap-8 md:gap-none my-7 px-[20px] md:px-[50px] lg:px-[86px]'>
			<Card
				subtext='DECENTRALIZED'
				title='Decentralized Network'
				img='gif1'
				alt='bg-[#00FFE5]'
				description='Decentralized Network in AvalonCert leverages blockchain technology to eliminate central points of failure, ensuring transparency, security, and trust in digital certification. This distributed framework enhances data integrity and prevents unauthorized alterations.'
			/>
			<Card
				subtext='PROTECTED'
				title='Top-Grade Security'
				img='gif2'
				alt='lg:right-10 bg-[#891FBA]'
				description='Top-Grade Security in AvalonCert ensures unparalleled protection through AI-driven encryption, blockchain immutability, and multi-layered authentication. With advanced compliance checks and real-time threat detection, AvalonCert guarantees secure and tamper-proof digital certification.'
				className='lg:order-1 lg:text-right'
			/>
			<Card
				subtext='EFFICIENT'
				title='AI  Integrated Encryption'
				img='gif3'
				alt='bg-[#A12F31]'
				description='AI Integrated Encryption in AvalonCert enhances digital certificate security by leveraging AI-driven encryption techniques. It optimizes key management, detects vulnerabilities in real time, and ensures adaptive cryptographic protection, making AvalonCert’s certification process more resilient and tamper-proof.'
			/>
		</div>
	);
};

export default Features;

const Card = ({
	subtext,
	title,
	img,
	alt,
	description,
	className,
}: {
	subtext: string;
	title: string;
	img: string;
	description: string;
	alt?: string;
	className?: string;
}) => {
	return (
		<div className='grid relative  md:grid-rows-2 lg:grid-rows-none z-20 lg:grid-cols-2 mt-12 md:min-h-[70vh]'>
			<div
				className={`flex flex-col relative z-20 gap-1 md:mt-7 ${
					className ? className : ""
				}`}>
				<p className='text-sm uppercase text-secondary space font-medium tracking-widerw'>
					{subtext}
				</p>
				<h1 className='font-bold text-5xl leading-[0.9] mb-5'>{title}</h1>
				<p className='text-tertiary '>{description}</p>
			</div>
			<div className='md:flex items-center h-full w-full hidden'>
				<DotLottieReact
					src={`/images/${img}.lottie`}
					autoplay
					loop
					className='object-contain h-full w-full max-h-72 lg:max-h-max'
				/>
			</div>
			<div
				className={`blurCircle z-10 absolute top-0 h-20 w-20 opacity-65 rounded-full select-none pointer-events-none blur-2xl ${
					alt ? alt : ""
				}`}></div>
		</div>
	);
};
