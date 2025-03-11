import { QuoteIcon } from "lucide-react";
import Image from "next/image";
import React from "react";

const FounderMessage = () => {
	return (
		<div className='w-screen px-[20px] md:px-[50px] lg:px-[86px] mt-12 min-h-[150vh]  md:min-h-[100vh] flex flex-col gap-4'>
			<div className='grid grid-rows-2 md:grid-rows-none md:grid-cols-2 h-[80vh]'>
				<div className='h-full relative'>
					<Image
						src='/images/logo.svg'
						alt='Avaloncert Logo big'
						fill
						className='object-contain'
					/>
				</div>
				<div className='flex flex-col gap-2 items-start text-lg leading-[1.4]'>
					<QuoteIcon className='rotate-180 size-6 fill-white' />
					<p>
						AvalonCert was born from a single vision: to break down the
						centralized, bureaucratic barriers that limit access to
						authenticity, trust, and security in the digital world. We live in
						an era where information is power, yet it often resides in the hands
						of a select few. We aim to change that.
					</p>{" "}
					<p>
						{" "}
						The inspiration stemmed from a simple question: &quot;What if
						everyone had the power to validate, certify, and protect their
						achievements and ideas without relying on intermediaries?&quot; This
						question led us to blockchain, a technology that doesn&apos;t just
						record transactions but builds trust where doubt once existed.{" "}
					</p>{" "}
					<p>
						{" "}
						Our goal isn&apos;t just to build a platform. It&apos;s to create a
						movement—a system where individuals, businesses, and institutions
						can certify their value and authenticity in an accessible,
						immutable, and decentralized way.
					</p>
					<h1 className='font-bold uppercase text-secondary tracking-wider'>
						founder
					</h1>
					<h1 className='font-bold uppercase text-secondary tracking-wider'>
						Antonio Rufino
					</h1>
				</div>
			</div>
		</div>
	);
};

export default FounderMessage;
