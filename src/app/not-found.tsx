import { Button } from "@/components/ui/Button";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import React from "react";

const Page = () => {
	return (
		<div className='w-screen h-screen flex items-center justify-center'>
			<div className='flex flex-col items-center text-center'>
				<h1 className='text-md mb-2 md:mb-0 leading-[0.1] space font-medium'>
					Oops! 404 Error!
				</h1>
				<h1 className='md:text-9xl text-7xl notfoundgradient -tracking-[3px] space font-bold'>
					Page not{" "}
				</h1>
				<h1 className='md:text-9xl text-7xl notfoundgradient -tracking-[3px] space font-bold'>
					found
				</h1>
				<Link href='/'>
					<Button
						variant='Outlined'
						className='flex mt-3 items-center md:px-1.5 px-[10px] justify-center py-2 gap-2 group !rounded-full max-w-max'>
						<span className='md:p-1.5 p-0.5 bg-purple-950 rounded-full group-hover:!text-white group-hover:rotate-45 transition duration-200'>
							<ArrowUpRight />{" "}
						</span>
						<p className='mr-2'>Back to home</p>
					</Button>
				</Link>
			</div>
		</div>
	);
};

export default Page;
