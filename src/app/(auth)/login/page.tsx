"use client";
import { Button } from "@/components/ui/Button";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signInSchema } from "@/schemas/signInSchema";
import { ArrowLeft } from "lucide-react";
import * as z from "zod";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
} from "@/components/ui/form";
import FormSuccess from "@/components/ui/FormSuccess";
import FormError from "@/components/ui/FormError";
import { authClient } from "@/lib/auth-client";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";

const Page = () => {
	const form = useForm<z.infer<typeof signInSchema>>({
		resolver: zodResolver(signInSchema),
		defaultValues: {
			email: "",
			password: "",
			remember: false,
		},
	});
	const [passwordShown, setPasswordShown] = useState<boolean>(false);
	const router = useRouter();
	const { data } = authClient.useSession();

	function handlePassword() {
		setPasswordShown(!passwordShown);
	}

	useEffect(() => {
		if (data?.session) {
			router.push("/dashboard");
		}
	}, [data?.session, router]);

	const [error, setError] = useState<string | undefined>("");
	const [success, setSuccess] = useState<string | undefined>("");
	const [loading, setLoading] = useState<boolean>(false);

	const onSubmit = (values: z.infer<typeof signInSchema>) => {
		setError("");
		setSuccess("");
		const validatedValues = signInSchema.safeParse(values);
		if (validatedValues.success) {
			const { email, password, remember } = validatedValues.data;
			authClient.signIn.email(
				{
					email,
					password,
					callbackURL: DEFAULT_LOGIN_REDIRECT,
					rememberMe: remember,
				},
				{
					onRequest: () => {
						setLoading(true);
					},
					onSuccess: () => {
						setSuccess("Redirecting to dashboard...");
					},
					onError: (ctx) => {
						setError(ctx.error.message);
						setLoading(false);
					},
				}
			);
		} else {
			setError("Validation failed");
			setLoading(false);
		}
	};

	async function signInGoogle() {
		await authClient.signIn.social({
			provider: "google",
			callbackURL: "/dashboard",
			errorCallbackURL: "/error",
			disableRedirect: false,
		});
	}

	async function signInGithub() {
		await authClient.signIn.social({
			provider: "github",
			callbackURL: "/dashboard",
			errorCallbackURL: "/error",
			disableRedirect: false,
		});
	}

	async function signInFacebook() {
		await authClient.signIn.social({
			provider: "facebook",
			callbackURL: "/dashboard",
			errorCallbackURL: "/error",
			disableRedirect: false,
		});
	}

	return (
		<div
			className='w-screen py-3 flex flex-col items-center justify-center'
			style={{ background: "var(--background-linear)" }}>
			<Link
				href='/'
				className=' mr-auto mx-9 px-3 py-1 mb-2 flex items-center gap-1 rounded-full border border-borderBright bg-borderSubtle text-sm'>
				<ArrowLeft className='size-4' />
				Return to homepage
			</Link>
			<div className='bg-loginBg px-9 rounded-3xl  border border-borderSubtle py-9 flex flex-col gap-2 items-center'>
				<h1 className='md:text-4xl font-bold leading-[0.7] text-3xl'>
					Sign in with email
				</h1>
				<p className='text-tertiary text-center text-sm md:text-md leading-[1.2] mb-2'>
					Secure your documents with just a click.
					<br /> For free
				</p>
				<Form {...form}>
					<form
						className='flex flex-col gap-1 w-full'
						onSubmit={form.handleSubmit(onSubmit)}>
						<FormField
							control={form.control}
							name='email'
							render={({ field }) => (
								<FormItem>
									<label
										htmlFor='email'
										className='mr-auto px-2 text-sm font-semibold text-gray-400'>
										Email
									</label>
									<div className='relative px-5 py-1.5 text-md space items-center w-[95%]  bg-[rgba(217,217,217,0.33)] rounded-md flex  gap-3'>
										<div className='pointer-events-none'>
											<svg
												xmlns='http://www.w3.org/2000/svg'
												fill='none'
												viewBox='0 0 24 24'
												strokeWidth={1.5}
												stroke='currentColor'
												className='size-6'>
												<path
													strokeLinecap='round'
													strokeLinejoin='round'
													d='M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75'
												/>
											</svg>
										</div>
										<FormControl>
											<input
												type='email'
												id='email'
												placeholder='abc@xyz.com'
												className='bg-transparent py-1 outline-none'
												{...field}
											/>
										</FormControl>
									</div>
									<FormMessage className='text-red-600' />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='password'
							render={({ field }) => (
								<FormItem>
									<label
										htmlFor='password'
										className='mr-auto mt-1 px-2 text-sm font-semibold text-gray-400'>
										Password
									</label>
									<div className='relative px-5 py-1.5 text-md space items-center w-[95%]  bg-[rgba(217,217,217,0.33)] rounded-md flex gap-3'>
										<div className='pointer-events-none'>
											<svg
												xmlns='http://www.w3.org/2000/svg'
												fill='none'
												viewBox='0 0 24 24'
												strokeWidth={1.5}
												stroke='currentColor'
												className='size-6'>
												<path
													strokeLinecap='round'
													strokeLinejoin='round'
													d='M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z'
												/>
											</svg>
										</div>
										<FormControl>
											<input
												{...field}
												type={passwordShown ? "text" : "password"}
												placeholder='Password'
												id='password'
												className='bg-transparent py-1 outline-none'
											/>
										</FormControl>
										<div
											className='cursor-pointer transition duration-200 hover:bg-[rgba(54,11,99,0.5)] p-1 rounded-full'
											onClick={() => handlePassword()}>
											{passwordShown ? (
												<svg
													xmlns='http://www.w3.org/2000/svg'
													fill='none'
													viewBox='0 0 24 24'
													strokeWidth={1.5}
													stroke='currentColor'
													className='size-6'>
													<path
														strokeLinecap='round'
														strokeLinejoin='round'
														d='M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88'
													/>
												</svg>
											) : (
												<svg
													xmlns='http://www.w3.org/2000/svg'
													fill='none'
													viewBox='0 0 24 24'
													strokeWidth={1.5}
													stroke='currentColor'
													className='size-6'>
													<path
														strokeLinecap='round'
														strokeLinejoin='round'
														d='M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z'
													/>
													<path
														strokeLinecap='round'
														strokeLinejoin='round'
														d='M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'
													/>
												</svg>
											)}
										</div>
									</div>
									<FormMessage className='text-red-600' />
								</FormItem>
							)}
						/>
						<div className='flex items-center justify-between w-[95%]'>
							<div className='flex gap-2 items-center '>
								<FormField
									control={form.control}
									name='remember'
									render={({ field }) => (
										<FormItem className='flex gap-1 '>
											<FormControl>
												<input
													type='checkbox'
													id='remember'
													checked={field.value}
													onChange={field.onChange}
													onBlur={field.onBlur}
													name={field.name}
													ref={field.ref}
												/>
											</FormControl>
											<label
												htmlFor='remember'
												className='select-none cursor-pointer text-tertiary text-sm !m-0'>
												Remember me
											</label>
										</FormItem>
									)}
								/>
							</div>
							<p className='text-sm hover:text-white transition duration-50   text-tertiary cursor-pointer'>
								Forgot password?
							</p>
						</div>
						<FormSuccess message={success} />
						<FormError message={error} />
						<Button
							variant='Purple'
							type='submit'
							className='w-[95%] py-2 rounded-md mt-2	text-center flex items-center justify-center'>
							{" "}
							{loading ? (
								<>
									<div role='status'>
										<svg
											aria-hidden='true'
											className='w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600'
											viewBox='0 0 100 101'
											fill='none'
											xmlns='http://www.w3.org/2000/svg'>
											<path
												d='M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z'
												fill='currentColor'
											/>
											<path
												d='M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z'
												fill='currentFill'
											/>
										</svg>
										<span className='sr-only'>Loading...</span>
									</div>
								</>
							) : (
								"Login"
							)}
						</Button>
					</form>
				</Form>
				<div className='grid grid-cols-3  place-items-center gap-2 '>
					<hr className='h-px border-none bg-[#3b3b3b] w-full' />
					<p className='text-sm text-tertiary'>Or sign in with</p>
					<hr className='h-px border-none bg-[#3b3b3b] w-full' />
				</div>
				<div className='grid gap-3 grid-cols-3 w-[95%] place-items-center'>
					<div
						className='rounded-sm hover:bg-gray-200 transition-colors duration-100 cursor-pointer bg-white flex items-center w-full py-2 justify-center'
						onClick={() => signInGoogle()}>
						<svg
							width='42'
							height='42'
							viewBox='0 0 42 42'
							fill='none'
							className='size-7'
							xmlns='http://www.w3.org/2000/svg'>
							<g clipPath='url(#clip0_182_130)'>
								<path
									d='M41.4994 21.3929C41.4994 19.6722 41.3598 18.4165 41.0576 17.1144H21.4087V24.8809H32.9422C32.7097 26.8109 31.4541 29.7176 28.6636 31.6707L28.6245 31.9308L34.8371 36.7436L35.2676 36.7866C39.2205 33.1358 41.4994 27.7643 41.4994 21.3929Z'
									fill='#4285F4'
								/>
								<path
									d='M21.409 41.8557C27.0594 41.8557 31.803 39.9953 35.2679 36.7865L28.6639 31.6707C26.8967 32.9031 24.5248 33.7635 21.409 33.7635C15.8748 33.7635 11.1777 30.1128 9.50327 25.0669L9.25784 25.0877L2.79786 30.0872L2.71338 30.322C6.15481 37.1584 13.2238 41.8557 21.409 41.8557Z'
									fill='#34A853'
								/>
								<path
									d='M9.5031 25.0669C9.0613 23.7647 8.80561 22.3694 8.80561 20.9278C8.80561 19.486 9.0613 18.0909 9.47986 16.7887L9.46815 16.5114L2.92722 11.4316L2.71321 11.5334C1.29483 14.3704 0.480957 17.5561 0.480957 20.9278C0.480957 24.2995 1.29483 27.4851 2.71321 30.322L9.5031 25.0669Z'
									fill='#FBBC05'
								/>
								<path
									d='M21.409 8.09205C25.3387 8.09205 27.9895 9.78953 29.501 11.2081L35.4073 5.44124C31.7799 2.06954 27.0594 0 21.409 0C13.2238 0 6.15481 4.69711 2.71338 11.5335L9.48003 16.7888C11.1777 11.7428 15.8748 8.09205 21.409 8.09205Z'
									fill='#EB4335'
								/>
							</g>
							<defs>
								<clipPath id='clip0_182_130'>
									<rect width='42' height='42' fill='white' />
								</clipPath>
							</defs>
						</svg>
					</div>
					<div
						className='rounded-sm hover:bg-gray-200 transition-colors  duration-100 cursor-pointer bg-white flex items-center w-full py-2 justify-center'
						onClick={() => signInGithub()}>
						<svg
							width='800px'
							height='800px'
							className='size-7'
							viewBox='0 -3.5 256 256'
							xmlns='http://www.w3.org/2000/svg'
							preserveAspectRatio='xMinYMin meet'>
							<g fill='#161614'>
								<path d='M127.505 0C57.095 0 0 57.085 0 127.505c0 56.336 36.534 104.13 87.196 120.99 6.372 1.18 8.712-2.766 8.712-6.134 0-3.04-.119-13.085-.173-23.739-35.473 7.713-42.958-15.044-42.958-15.044-5.8-14.738-14.157-18.656-14.157-18.656-11.568-7.914.872-7.752.872-7.752 12.804.9 19.546 13.14 19.546 13.14 11.372 19.493 29.828 13.857 37.104 10.6 1.144-8.242 4.449-13.866 8.095-17.05-28.32-3.225-58.092-14.158-58.092-63.014 0-13.92 4.981-25.295 13.138-34.224-1.324-3.212-5.688-16.18 1.235-33.743 0 0 10.707-3.427 35.073 13.07 10.17-2.826 21.078-4.242 31.914-4.29 10.836.048 21.752 1.464 31.942 4.29 24.337-16.497 35.029-13.07 35.029-13.07 6.94 17.563 2.574 30.531 1.25 33.743 8.175 8.929 13.122 20.303 13.122 34.224 0 48.972-29.828 59.756-58.22 62.912 4.573 3.957 8.648 11.717 8.648 23.612 0 17.06-.148 30.791-.148 34.991 0 3.393 2.295 7.369 8.759 6.117 50.634-16.879 87.122-64.656 87.122-120.973C255.009 57.085 197.922 0 127.505 0' />

								<path d='M47.755 181.634c-.28.633-1.278.823-2.185.389-.925-.416-1.445-1.28-1.145-1.916.275-.652 1.273-.834 2.196-.396.927.415 1.455 1.287 1.134 1.923M54.027 187.23c-.608.564-1.797.302-2.604-.589-.834-.889-.99-2.077-.373-2.65.627-.563 1.78-.3 2.616.59.834.899.996 2.08.36 2.65M58.33 194.39c-.782.543-2.06.034-2.849-1.1-.781-1.133-.781-2.493.017-3.038.792-.545 2.05-.055 2.85 1.07.78 1.153.78 2.513-.019 3.069M65.606 202.683c-.699.77-2.187.564-3.277-.488-1.114-1.028-1.425-2.487-.724-3.258.707-.772 2.204-.555 3.302.488 1.107 1.026 1.445 2.496.7 3.258M75.01 205.483c-.307.998-1.741 1.452-3.185 1.028-1.442-.437-2.386-1.607-2.095-2.616.3-1.005 1.74-1.478 3.195-1.024 1.44.435 2.386 1.596 2.086 2.612M85.714 206.67c.036 1.052-1.189 1.924-2.705 1.943-1.525.033-2.758-.818-2.774-1.852 0-1.062 1.197-1.926 2.721-1.951 1.516-.03 2.758.815 2.758 1.86M96.228 206.267c.182 1.026-.872 2.08-2.377 2.36-1.48.27-2.85-.363-3.039-1.38-.184-1.052.89-2.105 2.367-2.378 1.508-.262 2.857.355 3.049 1.398' />
							</g>
						</svg>
					</div>
					<div
						className='rounded-sm  hover:bg-gray-200 transition-colors  duration-100 cursor-pointer bg-white flex items-center w-full py-2 justify-center'
						onClick={() => signInFacebook()}>
						<svg
							xmlns='http://www.w3.org/2000/svg'
							xmlSpace='preserve'
							viewBox='0 0 40 40'
							className='size-7'>
							<linearGradient
								id='a'
								x1='-277.375'
								x2='-277.375'
								y1='406.6018'
								y2='407.5726'
								gradientTransform='matrix(40 0 0 -39.7778 11115.001 16212.334)'
								gradientUnits='userSpaceOnUse'>
								<stop offset='0' stopColor='#0062e0' />
								<stop offset='1' stopColor='#19afff' />
							</linearGradient>
							<path
								fill='url(#a)'
								d='M16.7 39.8C7.2 38.1 0 29.9 0 20 0 9 9 0 20 0s20 9 20 20c0 9.9-7.2 18.1-16.7 19.8l-1.1-.9h-4.4l-1.1.9z'
							/>
							<path
								fill='#fff'
								d='m27.8 25.6.9-5.6h-5.3v-3.9c0-1.6.6-2.8 3-2.8H29V8.2c-1.4-.2-3-.4-4.4-.4-4.6 0-7.8 2.8-7.8 7.8V20h-5v5.6h5v14.1c1.1.2 2.2.3 3.3.3 1.1 0 2.2-.1 3.3-.3V25.6h4.4z'
							/>
						</svg>
					</div>
				</div>
				<p className='text-tertiary text-center text-sm md:text-md leading-[1.2] mb-2'>
					Don&apos;t have an accout yet?{" "}
					<Link href='/signup'>
						<span className='text-white cursor-pointer font-bold'>
							Sign up
						</span>{" "}
					</Link>
					now
				</p>
			</div>
		</div>
	);
};

export default Page;
