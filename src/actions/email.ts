"use server";
import EmailTemplate from "@/components/EmailTemplate";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API);
export const sendEmail = async (
    {
        to,
        subject,
        text,
    }: {
        to: string;
        subject: string;
        text: string;
    }
) =>{
    await resend.emails.send({
        from: 'Support <support@mail.lamichhanenischal.com.np>',
        to: [to],
        subject: subject,
        react: EmailTemplate(text),
    });
}