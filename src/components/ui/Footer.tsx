import Image from "next/image";
import Link from "next/link";
import React from "react";

const Footer = () => {
	return (
		<div className='mt-12 px-[20px] md:px-[50px] lg:px-[86px] grid grid-cols-1 md:grid-cols-2 gap-12 min-h-[50vh] h-auto py-3 relative'>
			<div className='flex flex-col justify-between'>
				<div>
					<div className='h-16 w-48 relative -translate-x-6'>
						<Image
							src='/images/logoheader.png'
							fill
							alt='avaloncert logo small'
							className='object-contain'
						/>
					</div>
					<p className='space'>Encryption made simple.</p>
				</div>
				<p className='font-medium text-tertiary text-sm md:text-md'>
					© {new Date().getFullYear()} AVALONCERT. All rights reserved.
				</p>
			</div>
			<div className='flex flex-col justify-between items-start md:items-end'>
				<ul className='space text-tertiary text-left font-medium flex flex-col gap-3 mt-4'>
					<li className='cursor-pointer'>View Docs</li>
					<li className='cursor-pointer'>Support</li>
					<li className='cursor-pointer'>Follow on X</li>
					<li className='cursor-pointer'>Subscribe to News letter</li>
				</ul>
				<div className='flex gap-2 space text-tertiary underline cursor-pointer'>
					<Link href='/privacy-policy/en'>
						<p>Privacy policy</p>
					</Link>
					<p>Terms of use.</p>
				</div>
			</div>
			<div className='absolute left-0 bottom-0 h-3 blur-2xl w-screen bg-slate-500 '></div>
		</div>
	);
};

export default Footer;
