import { z } from "zod";

export const signUpSchema = z.object({
    email: z.string().email("Invalid email format"),
    password: z.string().min(8, "Password must be minimum 8 characters"),
    name: z.string().min(1, "Name is required")
});
