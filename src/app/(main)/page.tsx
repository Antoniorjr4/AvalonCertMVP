import React from "react";
import Hero from "@/components/homepage/Hero";
import Secure from "@/components/homepage/Secure";
import Features from "@/components/homepage/Features";
import Value from "@/components/homepage/Value";
import About from "@/components/homepage/About";
import { Button } from "@/components/ui/Button";
import Power from "@/components/homepage/Power";
import AuthX from "@/components/homepage/AuthX";
import FounderMessage from "@/components/homepage/FounderMessage";
import Link from "next/link";

const Home = () => {
	return (
		<>
			<Hero />
			<Secure />
			<Features />
			<Value />
			<About />
			<Power />
			<AuthX />
			<FounderMessage />
			<div className='flex flex-col gap-6 items-center my-24'>
				<h3 className='text-2xl md:text-3xl text-center font-bold'>
					Secure your documents with AvalonCert
				</h3>
				<Link href='/signup'>
					<Button variant='Purple' className='text-sm tracking-wide py-2'>
						Get Started
					</Button>
				</Link>
			</div>
		</>
	);
};

export default Home;
