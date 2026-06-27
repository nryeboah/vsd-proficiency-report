import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, LogOut, Download, AlertCircle, FileText } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ReportsByYear } from "@/components/ReportsByYear";

export default function LabDashboard() {
  const [, navigate] = useLocation();
  const [labId, setLabId] = useState<number | null>(null);
  const [labName, setLabName] = useState<string>("");

  useEffect(() => {
    const storedLabId = sessionStorage.getItem("labId");
    const storedLabName = sessionStorage.getItem("labName");

    if (!storedLabId || !storedLabName) {
      navigate("/lab-login");
      return;
    }

    setLabId(parseInt(storedLabId));
    setLabName(storedLabName);
  }, [navigate]);

  // Build dashboard data from individual queries
  const { data: results = [] } = trpc.lab.getTestResults.useQuery(
    { labId: labId || 0 },
    { enabled: labId !== null }
  );
  const { data: reports = [] } = trpc.lab.getReports.useQuery(
    { labId: labId || 0 },
    { enabled: labId !== null }
  );

  // Calculate stats - show dashboard even if no results, as long as labId exists
  const dashboard = labId ? {
    results,
    reports,
    stats: {} as any,
  } : null;

  const isLoading = false;
  const error = null;

  const handleLogout = () => {
    sessionStorage.removeItem("labId");
    sessionStorage.removeItem("labName");
    sessionStorage.removeItem("labToken");
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleDownloadReport = (fileUrl: string, fileName: string) => {
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = fileName;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!labId) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src="/manus-storage/d8312f08-5751-4f00-949c-65d0520f7dcd_3d4e1865.jpg" alt="Veterinary Services Department" className="h-12 w-auto" />
            <div>
              <h1 className="text-lg font-bold text-slate-900">Laboratory Dashboard</h1>
              <p className="text-xs text-slate-600">{labName}</p>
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
      <div className="max-w-6xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-800">Failed to load dashboard data. Please try again.</p>
            </CardContent>
          </Card>
        ) : dashboard ? (
          <div className="space-y-8">
            {/* Statistics Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              {Object.entries(dashboard.stats).map(([testType, stats]: any) => (
                <Card key={testType} className="border-0 shadow-md">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-slate-600">
                      {testType} Test
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-slate-900">
                        {stats.percentage.toFixed(1)}%
                      </div>
                      <p className="text-sm text-slate-600">
                        {stats.awarded} of {stats.total} marks
                      </p>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full"
                          style={{ width: `${Math.min(stats.percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Tabs for Results and Reports */}
            <Tabs defaultValue="results" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-slate-100">
                <TabsTrigger value="results">Test Results</TabsTrigger>
                <TabsTrigger value="reports">Reports</TabsTrigger>
              </TabsList>

              {/* Results Tab */}
              <TabsContent value="results" className="space-y-4">
                {["Tuberculosis - Auramine O stain", "Tuberculosis - Ziehl Neelsen stain", "Hemagglutination Test", "Hemagglutination Inhibition Test", "Bacteria Identification", "Brucellosis Test"].map((testType: string) => {
                  const testResults = dashboard.results.filter((r: any) => r.testType === testType);
                  return (
                    <Card key={testType} className="border-0 shadow-md">
                      <CardHeader>
                        <CardTitle className="text-lg">{testType} Test Results</CardTitle>
                        <CardDescription>
                          {testResults.length} samples tested
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {testResults.length === 0 ? (
                          <p className="text-slate-600 text-center py-8">
                            No results available for this test type
                          </p>
                        ) : (
                          <div className="overflow-x-auto">
                            <Table>
                              <TableHeader>
                                <TableRow className="border-slate-200">
                                  <TableHead className="text-slate-700">Sample ID</TableHead>
                                  <TableHead className="text-slate-700">Lab Result</TableHead>
                                  <TableHead className="text-slate-700">Expected Value</TableHead>
                                  <TableHead className="text-slate-700">Marks</TableHead>
                                  <TableHead className="text-slate-700">Status</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {testResults.map((result: any) => (
                                  <TableRow key={result.id} className="border-slate-200">
                                    <TableCell className="font-medium text-slate-900">
                                      {result.sampleId}
                                    </TableCell>
                                    <TableCell className="text-slate-600">
                                      {result.labResult || "N/A"}
                                    </TableCell>
                                    <TableCell className="text-slate-600">
                                      {result.expectedValue || "N/A"}
                                    </TableCell>
                                    <TableCell className="font-medium text-slate-900">
                                      {result.marksAwarded}/{result.marksPossible}
                                    </TableCell>
                                    <TableCell>
                                      <Badge
                                        variant={
                                          result.marksAwarded === result.marksPossible
                                            ? "default"
                                            : "secondary"
                                        }
                                        className={
                                          result.marksAwarded === result.marksPossible
                                            ? "bg-green-100 text-green-800"
                                            : "bg-amber-100 text-amber-800"
                                        }
                                      >
                                        {result.interpretation || "Incorrect"}
                                      </Badge>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </TabsContent>

              {/* Reports Tab */}
              <TabsContent value="reports" className="space-y-4">
                <ReportsByYear labId={labId} />
              </TabsContent>
            </Tabs>
          </div>
        ) : null}
      </div>
    </div>
  );
}
