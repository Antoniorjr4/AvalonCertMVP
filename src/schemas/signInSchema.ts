import { z } from "zod";


export const signInSchema = z.object({
    email: z.string().email("Email is required"),
    password: z.string().min(1, "Password is required"),
    remember: z.boolean().optional()
});