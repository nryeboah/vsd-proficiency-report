import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, LogOut, Upload, Copy, AlertCircle, BarChart3 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { AdminReportUpload } from "@/components/AdminReportUpload";
import { AdminReportsList } from "@/components/AdminReportsList";
import AdminTestResultEntry from "@/components/AdminTestResultEntry";

const TEST_TYPES = [
  "Tuberculosis - Auramine O stain",
  "Tuberculosis - Ziehl Neelsen stain",
  "Hemagglutination Test",
  "Hemagglutination Inhibition Test",
  "Bacteria Identification",
  "Brucellosis Test"
];

const TEST_TYPE_LABELS: Record<string, string> = {
  "Tuberculosis - Auramine O stain": "Auramine O",
  "Tuberculosis - Ziehl Neelsen stain": "Ziehl Neelsen",
  "Hemagglutination Test": "Hemagglutination",
  "Hemagglutination Inhibition Test": "HAI",
  "Bacteria Identification": "Bacteria ID",
  "Brucellosis Test": "Brucellosis Test"
};

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedLabId, setSelectedLabId] = useState<string>("");
  const [selectedTestType, setSelectedTestType] = useState<string>("Tuberculosis - Auramine O stain");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  useEffect(() => {
    const adminSession = sessionStorage.getItem("adminSession");
    if (!adminSession) {
      navigate("/admin-login");
    }
  }, [navigate]);

  const { data: labs, isLoading: labsLoading } = trpc.admin.getAllLabs.useQuery();
  const { data: stats, isLoading: statsLoading } = trpc.admin.getStatistics.useQuery();
  const uploadReport = trpc.admin.uploadReport.useMutation();

  const handleLogout = () => {
    sessionStorage.removeItem("adminSession");
    sessionStorage.removeItem("adminLoginTime");
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleCopyToken = (token: string) => {
    navigator.clipboard.writeText(token);
    toast.success("Token copied to clipboard");
  };

  const handleUploadReport = async () => {
    if (!selectedLabId || !uploadFile) {
      toast.error("Please select a laboratory and file");
      return;
    }

    // In a real app, you would upload the file to S3 first
    // For now, we'll simulate the upload
    toast.info("File upload feature coming soon");
  };

  const getScoreBadgeClass = (percentage: number) => {
    if (percentage >= 80) return "bg-green-50 text-green-700 border-green-200";
    if (percentage >= 60) return "bg-amber-50 text-amber-700 border-amber-200";
    return "bg-red-50 text-red-700 border-red-200";
  };

  const renderScoreBadge = (percentage: number) => (
    <Badge variant="outline" className={getScoreBadgeClass(percentage)}>
      {percentage.toFixed(1)}%
    </Badge>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src="/manus-storage/d8312f08-5751-4f00-949c-65d0520f7dcd_3d4e1865.jpg" alt="Veterinary Services Department" className="h-12 w-auto" />
            <div>
              <h1 className="text-lg font-bold text-slate-900">Admin Dashboard</h1>
              <p className="text-xs text-slate-600">Manage laboratories and proficiency reports</p>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="statistics" className="w-full space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-slate-100">
            <TabsTrigger value="statistics">Statistics</TabsTrigger>
            <TabsTrigger value="laboratories">Laboratories</TabsTrigger>
            <TabsTrigger value="test-results">Test Results</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          {/* Statistics Tab */}
          <TabsContent value="statistics" className="space-y-6">
            {statsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              </div>
            ) : stats ? (
              <>
                {/* Submission Statistics */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Submissions by Test Type</h3>
                  <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {Object.entries((stats as any)?.submissions || {}).map(([testType, count]: any) => (
                      <Card key={testType} className="border-0 shadow-md">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-slate-600">
                            {TEST_TYPE_LABELS[testType] || testType}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-3xl font-bold text-slate-900">{count}</div>
                          <p className="text-sm text-slate-600">submissions</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Lab Performance */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Laboratory Performance</h3>
                  <Card className="border-0 shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-slate-200 bg-slate-50">
                            <TableHead className="text-slate-700 font-semibold">Laboratory</TableHead>
                            {TEST_TYPES.map((testType) => (
                              <TableHead key={testType} className="text-slate-700 font-semibold text-center text-xs whitespace-nowrap">
                                {TEST_TYPE_LABELS[testType] || testType}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {Object.entries((stats as any)?.labScores || {}).map(([labName, scores]: any) => (
                            <TableRow key={labName} className="border-slate-200">
                              <TableCell className="font-medium text-slate-900">{labName}</TableCell>
                              {TEST_TYPES.map((testType) => (
                                <TableCell key={testType} className="text-center">
                                  {renderScoreBadge(scores[testType as keyof typeof scores]?.percentage || 0)}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </Card>
                </div>
              </>
            ) : null}
          </TabsContent>

          {/* Laboratories Tab */}
          <TabsContent value="laboratories" className="space-y-6">
            {labsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              </div>
            ) : labs && labs.length > 0 ? (
              <Card className="border-0 shadow-md overflow-hidden">
                <CardHeader>
                  <CardTitle>Registered Laboratories</CardTitle>
                  <CardDescription>{labs.length} laboratories registered</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-200">
                          <TableHead className="text-slate-700">Laboratory Name</TableHead>
                          <TableHead className="text-slate-700">Access Token</TableHead>
                          <TableHead className="text-slate-700">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {labs.map((lab) => (
                          <TableRow key={lab.id} className="border-slate-200">
                            <TableCell className="font-medium text-slate-900">{lab.name}</TableCell>
                            <TableCell className="font-mono text-sm text-slate-600">
                              {lab.accessToken}
                            </TableCell>
                            <TableCell>
                              <Button
                                onClick={() => handleCopyToken(lab.accessToken)}
                                variant="outline"
                                size="sm"
                                className="gap-2"
                              >
                                <Copy className="w-4 h-4" />
                                Copy Token
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </TabsContent>

          {/* Test Results Tab */}
          <TabsContent value="test-results" className="space-y-6">
            <AdminTestResultEntry labs={labs || []} />
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <AdminReportUpload />
            <AdminReportsList />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
