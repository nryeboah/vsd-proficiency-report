import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Lock, ArrowLeft, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function LabLogin() {
  const [, navigate] = useLocation();
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authenticate = trpc.lab.authenticate.useMutation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token.trim()) {
      setError("Please enter your access token");
      return;
    }

    setIsLoading(true);
    try {
      const result = await authenticate.mutateAsync({ token: token.trim() });
      if (result.lab) {
        // Store lab info in sessionStorage
        sessionStorage.setItem("labId", result.lab.id.toString());
        sessionStorage.setItem("labName", result.lab.name);
        sessionStorage.setItem("labToken", token);
        
        toast.success(`Welcome, ${result.lab.name}!`);
        navigate("/lab-dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Invalid access token. Please try again.");
      toast.error("Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <img src="/manus-storage/d8312f08-5751-4f00-949c-65d0520f7dcd_3d4e1865.jpg" alt="Veterinary Services Department" className="h-12 w-auto" />
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="gap-2 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md border-0 shadow-lg">
          <CardHeader className="space-y-4">
            <div className="flex justify-center">
              <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center">
                <Lock className="w-7 h-7 text-blue-600" />
              </div>
            </div>
            <div className="text-center">
              <CardTitle className="text-2xl">Laboratory Login</CardTitle>
              <CardDescription>
                Enter your unique access token to view your results
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              {error && (
                <Alert variant="destructive" className="border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="token" className="text-slate-700 font-medium">
                  Access Token
                </Label>
                <Input
                  id="token"
                  type="password"
                  placeholder="Enter your access token"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  disabled={isLoading}
                  className="border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                />
                <p className="text-xs text-slate-500">
                  Your access token was provided by the Veterinary Services Directorate
                </p>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  "Login"
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-200">
              <p className="text-center text-sm text-slate-600">
                Don't have an access token?{" "}
                <button
                  onClick={() => navigate("/")}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Contact your administrator
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
