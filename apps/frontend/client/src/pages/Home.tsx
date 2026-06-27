import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, BarChart3, FileText } from "lucide-react";

export default function Home() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/manus-storage/d8312f08-5751-4f00-949c-65d0520f7dcd_3d4e1865.jpg" alt="Veterinary Services Department" className="h-12 w-auto" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-20">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <h2 className="text-5xl font-bold text-slate-900 mb-6">
            Veterinary Laboratory Proficiency Testing
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Access your proficiency test results, download reports, and track your laboratory's performance across TB, Brucellosis, and HA tests.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Lab Access Card */}
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="pb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Lock className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle className="text-2xl">Laboratory Access</CardTitle>
              <CardDescription>
                View your test results and download proficiency reports
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600">
                Enter your unique access token to view your laboratory's proficiency testing results across all test types.
              </p>
              <Button
                onClick={() => navigate("/lab-login")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                size="lg"
              >
                Lab Login
              </Button>
            </CardContent>
          </Card>

          {/* Admin Dashboard Card */}
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="pb-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-indigo-600" />
              </div>
              <CardTitle className="text-2xl">Admin Dashboard</CardTitle>
              <CardDescription>
                Manage laboratories, upload reports, and view statistics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600">
                Access the admin panel to manage laboratory accounts, upload proficiency reports, and view comprehensive statistics.
              </p>
              <Button
                onClick={() => navigate("/admin-login")}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                size="lg"
              >
                Admin Login
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">View Results</h3>
            <p className="text-slate-600 text-sm">
              Access detailed test results for TB, Brucellosis, and HA proficiency tests
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Secure Access</h3>
            <p className="text-slate-600 text-sm">
              Token-based authentication ensures only authorized labs can access their data
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Download Reports</h3>
            <p className="text-slate-600 text-sm">
              Download PDF proficiency reports directly from the portal
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 bg-white/50 backdrop-blur-sm mt-20">
        <div className="max-w-6xl mx-auto px-4 py-8 text-center text-slate-600">
          <p>Veterinary Services Directorate - Proficiency Testing Portal</p>
        </div>
      </div>
    </div>
  );
}
