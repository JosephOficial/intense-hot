import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";
import { Resend } from "npm:resend@4.0.0";
import { renderAsync } from "npm:@react-email/components@0.0.22";
import React from "npm:react@18.3.1";
import { WelcomeEmail } from "./_templates/welcome-email.tsx";

const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string);
const hookSecret = Deno.env.get('SUPABASE_WEBHOOK_SECRET') as string;

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const payload = await req.text();
    const headers = Object.fromEntries(req.headers);
    
    console.log('Received email confirmation request');
    
    let emailData;
    
    // If webhook secret is configured, verify the webhook
    if (hookSecret) {
      try {
        const wh = new Webhook(hookSecret);
        emailData = wh.verify(payload, headers) as {
          user: { email: string };
          email_data: {
            token: string;
            token_hash: string;
            redirect_to: string;
            email_action_type: string;
          };
        };
      } catch (error) {
        console.error('Webhook verification failed:', error);
        return new Response(JSON.stringify({ error: 'Invalid webhook signature' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    } else {
      // Fallback for direct calls without webhook verification
      emailData = JSON.parse(payload);
    }

    const { user, email_data } = emailData;
    const { token_hash, email_action_type, redirect_to } = email_data;

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const confirmationUrl = `${supabaseUrl}/auth/v1/verify?token=${token_hash}&type=${email_action_type}&redirect_to=${redirect_to}`;

    console.log('Rendering email template for:', user.email);

    const html = await renderAsync(
      React.createElement(WelcomeEmail, {
        confirmationUrl,
        userEmail: user.email,
      })
    );

    console.log('Sending email via Resend...');

    const { data, error } = await resend.emails.send({
      from: 'Intense Hot <onboarding@resend.dev>',
      to: [user.email],
      subject: 'Bem-vindo ao Intense Hot! Confirme seu email',
      html,
    });

    if (error) {
      console.error('Error sending email:', error);
      throw error;
    }

    console.log('Email sent successfully:', data);

    return new Response(JSON.stringify({ success: true, id: data?.id }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in send-confirmation-email function:', error);
    return new Response(
      JSON.stringify({
        error: {
          message: error.message,
          details: error.toString(),
        },
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
});
