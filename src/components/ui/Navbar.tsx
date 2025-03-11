"use client";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { motion } from "framer-motion";

const Navbar = () => {
	const [isExpanded, setIsExpanded] = useState(false);
	const [hasSession, setHasSession] = useState(false);
	const handleNavExpand = () => {
		setIsExpanded((prev) => !prev);
		if (!isExpanded) {
			document.body.setAttribute("data-scroll-locked", "1");
		} else {
			document.body.removeAttribute("data-scroll-locked");
		}
	};

	useEffect(() => {
		const fetchSession = async () => {
			const { data: session } = await authClient.getSession();
			if (session) {
				setHasSession(true);
			}
		};

		fetchSession();
	}, []);

	useEffect(() => {
		const handleResize = () => {
			if (window.innerWidth >= 767) {
				document.body.removeAttribute("data-scroll-locked");
				setIsExpanded(false);
			}
		};

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	const containerVariants = {
		hidden: { opacity: 0 },
		visible: {
			opacity: 1,
			transition: {
				staggerChildren: 0.1,
			},
		},
	};

	const itemVariants = {
		hidden: { opacity: 0, y: 10 },
		visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
	};

	return (
		<header className='w-screen flex fixed justify-center items-center mt-3 z-50 '>
			<input
				type='checkbox'
				checked={isExpanded}
				onChange={(e) => {
					setIsExpanded(e.target.checked);
				}}
				className='hidden check'
				name='chk'
				id='chk'
			/>
			<nav className='min-w-[95%] md:min-w-[90%] px-3 py-2 backdrop-blur-3xl rounded-md navClip bg-navBg transition duration-200 '>
				<div className='flex justify-between relative z-20 items-center '>
					<div className='flex items-center justify-center w-32 md:w-44 relative h-12'>
						<Link href='/'>
							<Image
								src='/images/logoheader.png'
								fill
								alt='Avaloncert Logo'
								className='select-none'
								sizes=''
								style={{ objectFit: "cover" }}
							/>
						</Link>
					</div>
					<motion.ul
						variants={containerVariants}
						initial='hidden'
						animate='visible'
						className='md:flex ml-auto mr-3 gap-3 capitalize hidden space items-center font-medium text-secondary'>
						<Link href='/'>
							<motion.li
								variants={itemVariants}
								className='cursor-pointer hover:text-primary transition-colors duration-100'>
								home
							</motion.li>
						</Link>
						<Link href='/about'>
							<motion.li
								variants={itemVariants}
								className='cursor-pointer hover:text-primary transition-colors duration-100'>
								about
							</motion.li>
						</Link>
						<motion.li
							variants={itemVariants}
							className='cursor-pointer hover:text-primary transition-colors duration-100'>
							technologies
						</motion.li>
						<Link href='/blogs'>
							<motion.li
								variants={itemVariants}
								className='cursor-pointer hover:text-primary transition-colors duration-100'>
								blogs
							</motion.li>
						</Link>
						<motion.li
							variants={itemVariants}
							className='cursor-pointer hover:text-primary transition-colors duration-100'>
							insights
						</motion.li>
					</motion.ul>
					{hasSession ? (
						<>
							<Link href='/dashboard' className='ml-auto md:ml-2 mr-2 '>
								<Button
									variant='White'
									className='space py-1 text-md tracking-tight font-medium'
									animate>
									Dashboard
								</Button>
							</Link>
						</>
					) : (
						<>
							<Link href='/login' className='ml-auto md:ml-2 '>
								<Button
									variant='White'
									className='space py-1 text-md tracking-tight font-medium'
									animate>
									Login
								</Button>
							</Link>
							<Link href='/signup'>
								<Button
									variant='Purple'
									className='py-1 mx-2  space text-md tracking-tight  font-medium'
									animate>
									Sign up
								</Button>
							</Link>
						</>
					)}
					<svg
						width='16'
						height='16'
						viewBox='0 0 16 16'
						fill='#fff'
						onClick={() => handleNavExpand()}
						className='md:hidden mr-3 cursor-pointer'
						xmlns='http://www.w3.org/2000/svg'>
						<rect
							x='1'
							y='7.5'
							width='14'
							height='1'
							rx='0.5'
							className='-translate-y-1 origin-center transition duration-200'></rect>
						<rect
							x='1'
							y='7.5'
							width='14'
							height='1'
							rx='0.5'
							className='translate-y-1 origin-center transition duration-200'></rect>
					</svg>
				</div>
				<div
					className={`min-h-[75vh] invisible opacity-0 mt-12 md:hidden py-5 px-5 relative z-20 flex flex-col justify-between transition duration-200 mobnav ${
						isExpanded ? "pointer-events-auto" : "pointer-events-none"
					}`}>
					<ul className='text-3xl select-none capitalize flex flex-col gap-6 space font-medium text-tertiary'>
						<li className='active'>home</li>
						<li className='cursor-pointer hover:text-primary transition-colors duration-100'>
							about
						</li>
						<li className='cursor-pointer hover:text-primary transition-colors duration-100'>
							technologies
						</li>
						<li className='cursor-pointer hover:text-primary transition-colors duration-100'>
							blogs
						</li>
						<li className='cursor-pointer hover:text-primary transition-colors duration-100'>
							insights
						</li>
					</ul>
					<div className='grid grid-cols-4 max-w-max gap-7'>
						<svg
							xmlns='http://www.w3.org/2000/svg'
							viewBox='0 0 24 24'
							fill='currentColor'
							className='size-12 p-2 border border-borderSubtle rounded-md hover:bg-[#2e1841] transition-colors duration-200 cursor-pointer'>
							<path d='M17.6874 3.0625L12.6907 8.77425L8.37045 3.0625H2.11328L9.58961 12.8387L2.50378 20.9375H5.53795L11.0068 14.6886L15.7863 20.9375H21.8885L14.095 10.6342L20.7198 3.0625H17.6874ZM16.6232 19.1225L5.65436 4.78217H7.45745L18.3034 19.1225H16.6232Z'></path>
						</svg>
						<svg
							xmlns='http://www.w3.org/2000/svg'
							viewBox='0 0 24 24'
							fill='currentColor'
							className='size-12 p-2 rounded-md border border-borderSubtle hover:bg-[#2e1841] transition-colors duration-200 cursor-pointer'>
							<path d='M12.001 22C6.47813 22 2.00098 17.5228 2.00098 12C2.00098 6.47715 6.47813 2 12.001 2C17.5238 2 22.001 6.47715 22.001 12C22.001 17.5228 17.5238 22 12.001 22ZM18.671 12C18.65 11.425 18.2932 10.916 17.7598 10.7C17.2265 10.4841 16.6161 10.6016 16.201 11C15.0634 10.2267 13.7262 9.7995 12.351 9.77L13.001 6.65L15.141 7.1C15.1935 7.58851 15.5932 7.96647 16.0839 7.99172C16.5745 8.01696 17.0109 7.68201 17.1133 7.20147C17.2157 6.72094 16.9538 6.23719 16.4955 6.06019C16.0372 5.88318 15.5181 6.06536 15.271 6.49L12.821 6C12.74 5.98224 12.6554 5.99763 12.5858 6.04272C12.5163 6.08781 12.4678 6.15886 12.451 6.24L11.711 9.71C10.3189 9.73099 8.96325 10.1585 7.81098 10.94C7.38972 10.5436 6.77418 10.4333 6.2415 10.6588C5.70882 10.8842 5.35944 11.4028 5.35067 11.9812C5.3419 12.5595 5.67538 13.0885 6.20098 13.33C6.18972 13.4765 6.18972 13.6235 6.20098 13.77C6.20098 16.01 8.81098 17.83 12.031 17.83C15.251 17.83 17.861 16.01 17.861 13.77C17.8722 13.6235 17.8722 13.4765 17.861 13.33C18.3646 13.0797 18.6797 12.5623 18.671 12ZM8.67098 13C8.67098 12.4477 9.11869 12 9.67098 12C10.2233 12 10.671 12.4477 10.671 13C10.671 13.5523 10.2233 14 9.67098 14C9.40576 14 9.15141 13.8946 8.96387 13.7071C8.77633 13.5196 8.67098 13.2652 8.67098 13ZM14.481 15.75C13.7715 16.2847 12.8986 16.5568 12.011 16.52C11.1234 16.5568 10.2505 16.2847 9.54098 15.75C9.45288 15.6427 9.46057 15.486 9.55877 15.3878C9.65696 15.2896 9.81363 15.2819 9.92098 15.37C10.5222 15.811 11.2561 16.0333 12.001 16C12.7468 16.0406 13.4841 15.8254 14.091 15.39C14.1624 15.3203 14.2656 15.2941 14.3617 15.3211C14.4577 15.3482 14.5321 15.4244 14.5567 15.5211C14.5813 15.6178 14.5524 15.7203 14.481 15.79V15.75ZM14.301 14.04C13.7487 14.04 13.301 13.5923 13.301 13.04C13.301 12.4877 13.7487 12.04 14.301 12.04C14.8533 12.04 15.301 12.4877 15.301 13.04C15.312 13.3138 15.2101 13.5802 15.0192 13.7767C14.8282 13.9733 14.565 14.083 14.291 14.08L14.301 14.04Z'></path>
						</svg>
						<svg
							xmlns='http://www.w3.org/2000/svg'
							viewBox='0 0 24 24'
							fill='currentColor'
							className='size-12 p-2 rounded-md border border-borderSubtle hover:bg-[#2e1841] transition-colors duration-200 cursor-pointer'>
							<path d='M2.14753 11.8099C7.3949 9.52374 10.894 8.01654 12.6447 7.28833C17.6435 5.20916 18.6822 4.84799 19.3592 4.83606C19.5081 4.83344 19.8411 4.87034 20.0567 5.04534C20.2388 5.1931 20.2889 5.39271 20.3129 5.5328C20.3369 5.6729 20.3667 5.99204 20.343 6.2414C20.0721 9.08763 18.9 15.9947 18.3037 19.1825C18.0514 20.5314 17.5546 20.9836 17.0736 21.0279C16.0283 21.1241 15.2345 20.3371 14.2221 19.6735C12.6379 18.635 11.7429 17.9885 10.2051 16.9751C8.42795 15.804 9.58001 15.1603 10.5928 14.1084C10.8579 13.8331 15.4635 9.64397 15.5526 9.26395C15.5637 9.21642 15.5741 9.03926 15.4688 8.94571C15.3636 8.85216 15.2083 8.88415 15.0962 8.9096C14.9373 8.94566 12.4064 10.6184 7.50365 13.928C6.78528 14.4212 6.13461 14.6616 5.55163 14.649C4.90893 14.6351 3.67265 14.2856 2.7536 13.9869C1.62635 13.6204 0.730432 13.4267 0.808447 12.8044C0.849081 12.4803 1.29544 12.1488 2.14753 11.8099Z'></path>
						</svg>
						<svg
							xmlns='http://www.w3.org/2000/svg'
							viewBox='0 0 24 24'
							fill='currentColor'
							className='size-12 p-2 rounded-md border border-borderSubtle hover:bg-[#2e1841] transition-colors duration-200 cursor-pointer'>
							<path d='M18.3362 18.339H15.6707V14.1622C15.6707 13.1662 15.6505 11.8845 14.2817 11.8845C12.892 11.8845 12.6797 12.9683 12.6797 14.0887V18.339H10.0142V9.75H12.5747V10.9207H12.6092C12.967 10.2457 13.837 9.53325 15.1367 9.53325C17.8375 9.53325 18.337 11.3108 18.337 13.6245V18.339H18.3362ZM7.00373 8.57475C6.14573 8.57475 5.45648 7.88025 5.45648 7.026C5.45648 6.1725 6.14648 5.47875 7.00373 5.47875C7.85873 5.47875 8.55173 6.1725 8.55173 7.026C8.55173 7.88025 7.85798 8.57475 7.00373 8.57475ZM8.34023 18.339H5.66723V9.75H8.34023V18.339ZM19.6697 3H4.32923C3.59498 3 3.00098 3.5805 3.00098 4.29675V19.7033C3.00098 20.4202 3.59498 21 4.32923 21H19.6675C20.401 21 21.001 20.4202 21.001 19.7033V4.29675C21.001 3.5805 20.401 3 19.6675 3H19.6697Z'></path>
						</svg>
					</div>
				</div>
			</nav>
		</header>
	);
};

export default Navbar;
