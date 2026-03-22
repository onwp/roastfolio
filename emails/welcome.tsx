import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Hr,
} from "@react-email/components";
import * as React from "react";

interface WelcomeEmailProps {
  name?: string;
}

export default function WelcomeEmail({ name }: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to RoastFolio — brutally honest design feedback</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={logoSection}>
            <Heading style={logoText}>
              <span style={logoAccent}>roast</span>
              <span style={logoPlain}>folio</span>
            </Heading>
          </Section>

          <Heading style={heading}>
            Welcome{name ? `, ${name}` : ""}!
          </Heading>

          <Text style={paragraph}>
            Your RoastFolio account has been created. You now have access to the
            most brutally honest design feedback on the internet.
          </Text>

          <Text style={paragraph}>
            Here is what you can do:
          </Text>

          <Text style={listItem}>
            Browse roasts of real websites scored 0-100
          </Text>
          <Text style={listItem}>
            Submit your own site for a design roast
          </Text>
          <Text style={listItem}>
            Get section-by-section breakdowns with actionable feedback
          </Text>

          <Hr style={hr} />

          <Text style={footer}>
            RoastFolio — The honest design feedback nobody else will give you.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main: React.CSSProperties = {
  backgroundColor: "#0a0a0b",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
};

const container: React.CSSProperties = {
  margin: "0 auto",
  padding: "40px 24px",
  maxWidth: "480px",
};

const logoSection: React.CSSProperties = {
  textAlign: "center" as const,
  marginBottom: "32px",
};

const logoText: React.CSSProperties = {
  fontSize: "28px",
  fontWeight: 700,
  margin: "0",
};

const logoAccent: React.CSSProperties = {
  color: "#f97316",
};

const logoPlain: React.CSSProperties = {
  color: "#ffffff",
};

const heading: React.CSSProperties = {
  color: "#ffffff",
  fontSize: "22px",
  fontWeight: 600,
  marginBottom: "16px",
};

const paragraph: React.CSSProperties = {
  color: "#a1a1aa",
  fontSize: "15px",
  lineHeight: "1.6",
  margin: "0 0 12px",
};

const listItem: React.CSSProperties = {
  color: "#a1a1aa",
  fontSize: "15px",
  lineHeight: "1.6",
  margin: "0 0 6px",
  paddingLeft: "16px",
};

const hr: React.CSSProperties = {
  borderColor: "#27272a",
  margin: "32px 0",
};

const footer: React.CSSProperties = {
  color: "#52525b",
  fontSize: "12px",
  textAlign: "center" as const,
};
