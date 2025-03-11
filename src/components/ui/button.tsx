import React, { ReactNode } from "react";
import clsx from "clsx";
import { motion } from "motion/react";

interface ButtonProps {
	children: ReactNode;
	variant:
		| "White"
		| "Black"
		| "Purple"
		| "Outlined"
		| "ghost"
		| "default"
		| "outline";
	className?: string;
	onClick?: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
	type?: "submit" | "reset" | "button";
	animate?: boolean;
	disabled?: boolean;
	title?: string;
}

const Button = ({
	children,
	variant,
	className,
	type,
	onClick,
	animate,
	title,
	disabled,
}: ButtonProps) => {
	const styles = {
		White: "bg-white text-background hover:bg-[#e6e6e6]",
		ghost: "bg-white text-background hover:bg-[#e6e6e6]",
		Black: "bg-black text-primary hover:bg-[#262626]",
		default: "bg-black text-primary hover:bg-[#262626]",
		Purple: "bg-button text-primary hover:bg-[#6345e9]",
		Outlined:
			"bg-transparent text-primary hover:bg-white border border-borderSubtle hover:text-black",
		outline:
			"bg-transparent text-primary hover:bg-white border border-borderSubtle hover:text-black",
	};

	if (animate) {
		return (
			<motion.button
				className={clsx(
					"px-4 rounded-sm outline-none transition duration-200",
					styles[variant],
					className
				)}
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 0.8, ease: "easeOut" }}
				type={type}
				onClick={onClick}
				disabled={disabled}>
				{" "}
				{children}
			</motion.button>
		);
	}

	return (
		<button
			className={clsx(
				"px-4 py-2 rounded-sm outline-none transition duration-200",
				styles[variant],
				className
			)}
			type={type}
			onClick={onClick}
			title={title}
			disabled={disabled}>
			{" "}
			{children}
		</button>
	);
};

export { Button };
