import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { Resend } from "npm:resend@4.0.0";
import { renderAsync } from "npm:@react-email/components@0.0.22";
import React from "npm:react@18.3.1";
import { WelcomeEmail } from "./_templates/welcome-email.tsx";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string);

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { 
      status: 405,
      headers: corsHeaders,
    });
  }

  try {
    console.log('=== Send Confirmation Email Function Started ===');
    const body = await req.json();
    console.log('Request body:', JSON.stringify(body));
    
    const { email, userId } = body;
    console.log('Received email confirmation request for:', email, 'userId:', userId);

    if (!email) {
      return new Response(
        JSON.stringify({ error: 'Email is required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Initialize Supabase Admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // For resending confirmation, use the resend API endpoint
    if (!userId) {
      console.log('Resending confirmation email using Supabase resend endpoint');
      const { error: resendError } = await supabaseAdmin.auth.resend({
        type: 'signup',
        email: email,
        options: {
          emailRedirectTo: `${Deno.env.get('SUPABASE_URL')}/auth/v1/verify`
        }
      });

      if (resendError) {
        console.error('Error resending confirmation:', resendError);
        throw resendError;
      }

      console.log('Confirmation email resent successfully via Supabase');
      return new Response(JSON.stringify({ success: true, message: 'Confirmation email resent' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Generate email confirmation link for new signups
    let confirmationUrl = '';
    
    const { data, error } = await supabaseAdmin.auth.admin.generateLink({
      type: 'signup',
      email: email,
    });

    if (error) {
      console.error('Error generating confirmation link:', error);
      throw error;
    }

    confirmationUrl = data.properties.action_link;
    console.log('Generated confirmation link');

    console.log('Rendering email template for:', email);

    const html = await renderAsync(
      React.createElement(WelcomeEmail, {
        confirmationUrl,
        userEmail: email,
      })
    );

    console.log('Sending email via Resend...');

    const { data, error } = await resend.emails.send({
      from: 'Intense Hot <onboarding@resend.dev>',
      to: [email],
      subject: 'Bem-vindo ao Intense Hot! Confirme seu email',
      html,
    });

    if (error) {
      console.error('Error sending email:', error);
      throw error;
    }

    console.log('Email sent successfully:', data);
    console.log('=== Send Confirmation Email Function Completed ===');

    return new Response(JSON.stringify({ success: true, id: data?.id }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('=== ERROR in send-confirmation-email function ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('Full error:', JSON.stringify(error, null, 2));
    
    return new Response(
      JSON.stringify({
        error: {
          message: error.message,
          details: error.toString(),
          stack: error.stack,
        },
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
