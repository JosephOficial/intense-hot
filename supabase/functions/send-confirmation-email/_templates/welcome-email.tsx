import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22';
import * as React from 'npm:react@18.3.1';

interface WelcomeEmailProps {
  confirmationUrl: string;
  userEmail: string;
}

export const WelcomeEmail = ({
  confirmationUrl,
  userEmail,
}: WelcomeEmailProps) => (
  <Html>
    <Head />
    <Preview>Bem-vindo ao Intense Hot! Confirme seu email para começar</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={imageSection}>
          <Img
            src="https://a09e7e49-6288-45ce-a487-f887a825a60b.lovableproject.com/src/assets/welcome-banner.jpg"
            alt="Seja Bem-vindo ao Intense Hot"
            style={bannerImage}
          />
        </Section>
        
        <Section style={contentSection}>
          <Heading style={h1}>Confirme seu Email</Heading>
          
          <Text style={text}>
            Olá! Estamos felizes em ter você no <strong>Intense Hot</strong>.
          </Text>
          
          <Text style={text}>
            Para começar a aproveitar todas as funcionalidades da plataforma, 
            você precisa confirmar seu endereço de email.
          </Text>
          
          <Section style={buttonSection}>
            <Link
              href={confirmationUrl}
              target="_blank"
              style={button}
            >
              Confirmar Email
            </Link>
          </Section>
          
          <Text style={alternativeText}>
            Ou copie e cole este link no seu navegador:
          </Text>
          
          <Text style={linkText}>
            {confirmationUrl}
          </Text>
          
          <Text style={warningText}>
            Este link expira em 24 horas. Se você não solicitou este cadastro, 
            pode ignorar este email com segurança.
          </Text>
        </Section>
        
        <Section style={footer}>
          <Text style={footerText}>
            © 2025 Intense Hot. Todos os direitos reservados.
          </Text>
          <Text style={footerText}>
            Você recebeu este email porque criou uma conta em nossa plataforma.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);

export default WelcomeEmail;

// Estilos
const main = {
  backgroundColor: '#0a0a0a',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
};

const container = {
  margin: '0 auto',
  padding: '0',
  maxWidth: '600px',
};

const imageSection = {
  padding: '0',
  margin: '0',
};

const bannerImage = {
  width: '100%',
  height: 'auto',
  display: 'block',
  margin: '0',
  padding: '0',
};

const contentSection = {
  padding: '40px 30px',
  backgroundColor: '#1a1a1a',
};

const h1 = {
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '0 0 20px',
  textAlign: 'center' as const,
};

const text = {
  color: '#e0e0e0',
  fontSize: '16px',
  lineHeight: '24px',
  margin: '16px 0',
};

const buttonSection = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const button = {
  backgroundColor: '#ef4444',
  borderRadius: '8px',
  color: '#ffffff',
  fontSize: '18px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '14px 40px',
  lineHeight: '24px',
};

const alternativeText = {
  color: '#9ca3af',
  fontSize: '14px',
  margin: '24px 0 8px',
  textAlign: 'center' as const,
};

const linkText = {
  color: '#60a5fa',
  fontSize: '12px',
  margin: '0 0 24px',
  wordBreak: 'break-all' as const,
  textAlign: 'center' as const,
};

const warningText = {
  color: '#9ca3af',
  fontSize: '13px',
  lineHeight: '20px',
  margin: '24px 0 0',
  padding: '16px',
  backgroundColor: '#2a2a2a',
  borderRadius: '6px',
  borderLeft: '4px solid #ef4444',
};

const footer = {
  padding: '20px 30px',
  backgroundColor: '#0a0a0a',
  borderTop: '1px solid #2a2a2a',
};

const footerText = {
  color: '#6b7280',
  fontSize: '12px',
  lineHeight: '18px',
  margin: '4px 0',
  textAlign: 'center' as const,
};
