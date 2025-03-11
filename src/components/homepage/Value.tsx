import React from "react";	

const Value = () => {
	return (
		<div className='w-screen bgBlur  min-h-screen relative flex gap-7 flex-col items-center justify-center after:lg:size-40 after:size-32 z-10 after:absolute after:bg-yellow-600 after:opacity-90 after:rounded-full after:blur-3xl'>
			<h1 className='font-bold text-3xl md:text-4xl lg:text-5xl text-center leading-[0.9] first-letter:capitalize relative z-50'>
				more than a service we add	
			</h1>
			<p className='playfair text-3xl md:text-4xl lg:text-5xl italic font-semibold relative text-[#CA9F67] z-50'>value</p>
			<h1 className='font-bold text-3xl md:text-4xl lg:text-5xl text-center leading-[0.9] relative z-50'>
				to your business
			</h1>
		</div>
	);
};

export default Value;
