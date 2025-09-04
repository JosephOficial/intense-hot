import { AlertTriangle, ExternalLink, Shield } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function SecurityWarnings() {
  const warnings = [
    {
      title: "Extension Versions Outdated",
      description: "Some database extensions are not using the recommended versions",
      action: "Update extensions in Supabase Dashboard",
      link: "https://supabase.com/docs/guides/database/database-linter?lint=0022_extension_versions_outdated",
      level: "warning" as const
    },
    {
      title: "OTP Long Expiry",
      description: "OTP expiry time exceeds security recommendations",
      action: "Reduce OTP expiry time in Auth settings",
      link: "https://supabase.com/docs/guides/platform/going-into-prod#security",
      level: "warning" as const
    },
    {
      title: "Leaked Password Protection Disabled",
      description: "Password security feature is currently disabled",
      action: "Enable leaked password protection",
      link: "https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection",
      level: "warning" as const
    }
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Configuration Required
          </CardTitle>
          <CardDescription>
            The following security settings need to be configured in your Supabase dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {warnings.map((warning, index) => (
            <Alert key={index} className="border-warning">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>{warning.title}</AlertTitle>
              <AlertDescription className="mt-2 space-y-2">
                <p>{warning.description}</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex items-center gap-2"
                  onClick={() => window.open(warning.link, '_blank')}
                >
                  <ExternalLink className="h-3 w-3" />
                  {warning.action}
                </Button>
              </AlertDescription>
            </Alert>
          ))}
          
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertTitle>Security Improvements Applied</AlertTitle>
            <AlertDescription>
              ✅ Fixed infinite recursion in room member policies<br/>
              ✅ Secured message access control based on room membership<br/>
              ✅ Protected user profile privacy settings<br/>
              ✅ Restricted rating system access<br/>
              ✅ Added input sanitization for chat messages<br/>
              ✅ Created secure default privacy settings for new profiles
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}