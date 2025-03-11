import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "./db";
import { nextCookies } from "better-auth/next-js";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";
import { sendEmail } from "@/actions/email";
 
export const auth = betterAuth({
   database: prismaAdapter(db, {
      provider: "postgresql"
   }), 
   session: {
      expiresIn: 60 * 60 * 24 * 1,
      updateAge: 60 * 60 * 24
  },
   account: {
      accountLinking:{
         enabled: true,
         trustedProviders: ["google", "github", "facebook"]
      }
   },
   emailAndPassword: {  
        enabled: true,
        autoSignIn: false,
        requireEmailVerification: true
    },      
    socialProviders: { 
       github: { 
        clientId: process.env.GITHUB_ID!, 
        clientSecret: process.env.GITHUB_SECRET!, 
       },
       google: { 
         clientId: process.env.GOOGLE_ID!, 
         clientSecret: process.env.GOOGLE_SECRET!, 
        },
        facebook: {
            clientId: process.env.FACEBOOK_ID!,
            clientSecret: process.env.FACEBOOK_SECRET!
        }
    },
    emailVerification:{
      sendOnSignUp: true,
      expiresIn: 600,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({user, token}) =>{
         const verificationUrl = `${process.env.BETTER_AUTH_URL}/api/auth/verify-email?token=${token}&callbackURL=${DEFAULT_LOGIN_REDIRECT}`;
         await sendEmail({
            to: user.email,
            subject: "Verify your email address",
            text: `${verificationUrl}`
         });
      }
    },
    plugins:[nextCookies()]
}) 