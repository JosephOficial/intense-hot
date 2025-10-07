import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { Resend } from "npm:resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ConfirmationEmailRequest {
  email: string;
  confirmationUrl: string;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("Request received:", req.method);

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, confirmationUrl }: ConfirmationEmailRequest = await req.json();
    console.log("Processing email for:", email);

    if (!email || !confirmationUrl) {
      throw new Error("Email e URL de confirmação são obrigatórios");
    }

    // Send email via Resend
    const emailResponse = await resend.emails.send({
      from: "App Intense <onboarding@resend.dev>",
      to: [email],
      subject: "Confirme seu email - App Intense",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #333; text-align: center;">Bem-vindo ao App Intense!</h1>
          <p style="font-size: 16px; color: #555; line-height: 1.5;">
            Obrigado por se cadastrar! Para começar a usar sua conta, confirme seu email clicando no botão abaixo:
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${confirmationUrl}" 
               style="background-color: #6366f1; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">
              Confirmar Email
            </a>
          </div>
          <p style="font-size: 14px; color: #777; margin-top: 30px;">
            Ou copie e cole este link no seu navegador:<br>
            <a href="${confirmationUrl}" style="color: #6366f1; word-break: break-all;">
              ${confirmationUrl}
            </a>
          </p>
          <p style="font-size: 12px; color: #999; margin-top: 40px; text-align: center;">
            Se você não criou esta conta, pode ignorar este email.
          </p>
        </div>
      `,
    });

    if (emailResponse.error) {
      console.error("Resend error:", emailResponse.error);
      throw emailResponse.error;
    }

    console.log("Email sent successfully:", emailResponse);

    return new Response(
      JSON.stringify({ 
        success: true,
        message: "Email de confirmação enviado com sucesso"
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in send-confirmation-email function:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message || "Erro ao enviar email de confirmação",
        details: error
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
