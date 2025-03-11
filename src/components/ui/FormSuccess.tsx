import { CheckCircle2 } from "lucide-react";
import React from "react";

const FormSuccess = ({ message }: { message: string | undefined }) => {
	if (!message) {
		return null;
	}
	return (
		<div className='w-[95%] bg-emerald-500/15 items-center rounded-md gap-2 text-sm flex text-emerald-500  px-2 py-2'>
			<CheckCircle2 className='size-5' />
			<p>{message}</p>
		</div>
	);
};

export default FormSuccess;
