import { TriangleAlert } from "lucide-react";
import React from "react";

const FormError = ({ message }: { message: string | undefined }) => {
	if (!message) {
		return null;
	}
	return (
		<div className='w-[95%]  items-center bg-destructive/20 text-sm  border border-destructive rounded-md gap-2 flex text-red-500 my-1  px-2 py-2'>
			<TriangleAlert className='size-5' />
			<p>{message}</p>
		</div>
	);
};

export default FormError;
