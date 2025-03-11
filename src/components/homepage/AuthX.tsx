import Image from "next/image";
import React from "react";
import { Button } from "@/components/ui/Button";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

const AuthX = () => {
	return (
		<div className='w-screen min-h-[80vh] px-[20px] md:px-[50px] lg:px-[86px] pt-12 mt-24 relative flex flex-col gap-4'>
			<div className='flex gap-2 items-end '>
				<div className='size-12 relative'>
					<Image
						src='/images/avaloncert_small.jpeg'
						fill
						alt='Avaloncert Logo'
						className='object-contain'
					/>
				</div>
				<h1 className='uppercase font-bold text-2xl md:text-3xl'>$authx:</h1>
				<div className='grid'>
					<p className='text-md md:text-xl hidden md:block gridOne text-tertiary font-medium'>
						The Token of Innovation and Digital Protection
					</p>
					<p className='gridOne text-md  md:hidden md:text-xl text-tertiary font-medium'>
						Innovate with us
					</p>
				</div>
			</div>
			<div className='grid grid-cols-1 md:grid-cols-2 min-h-64'>
				<div className='flex flex-col gap-5'>
					<h1 className='text-lg text-tertiary'>
						AUTHAX is the native cryptocurrency token of AvalonCert, a platform
						that likely focuses on digital certification, authentication, or
						blockchain-based verification. As a core component of the AvalonCert
						ecosystem, AUTHAX serves multiple functions, such as facilitating
						transactions, securing the network, incentivizing participation, or
						granting access to specific platform features.
					</h1>
					<Link href='/blogs/'>
						<Button
							variant='Purple'
							className='py-2 flex gap-1 mr-auto items-center group'>
							Learn More
							<ChevronRight className='size-5' />
						</Button>
					</Link>
				</div>
				<div className='relative hidden md:block h-full w-full'>
					<Image
						src='/images/puzzle.png'
						fill
						alt='A image showcasing puzzle'
						className='object-contain'
					/>
				</div>
			</div>
		</div>
	);
};

export default AuthX;
