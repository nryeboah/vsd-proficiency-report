import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp, Download, FileText } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';

function DownloadButton({ report, labId }: { report: any; labId: number }) {
  const [isLoading, setIsLoading] = useState(false);
  const downloadQuery = trpc.lab.downloadReport.useQuery(
    { labId, fileKey: report.fileKey },
    { enabled: false }
  );

  const handleDownload = async () => {
    setIsLoading(true);
    try {
      const result = await downloadQuery.refetch();
      if (result.data?.signedUrl) {
        const link = document.createElement('a');
        link.href = result.data.signedUrl;
        link.download = report.fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Download started');
      }
    } catch (error) {
      toast.error('Failed to download report');
      console.error('Download error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      size="sm"
      variant="outline"
      className="gap-2"
      onClick={handleDownload}
      disabled={isLoading}
    >
      {isLoading ? (
        <Spinner className="h-4 w-4" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      Download
    </Button>
  );
}

interface ReportsByYearProps {
  labId: number;
}

export function ReportsByYear({ labId }: ReportsByYearProps) {
  const [expandedYear, setExpandedYear] = useState<number | null>(null);

  const yearsQuery = trpc.lab.getYears.useQuery({ labId });
  const reportsQuery = trpc.lab.getReports.useQuery(
    { labId, year: expandedYear || undefined },
    { enabled: expandedYear !== null }
  );

  if (yearsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner />
      </div>
    );
  }

  const years = yearsQuery.data || [];

  if (years.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">No proficiency reports available yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">Proficiency Reports</h3>
      {years.map((year) => (
        <Card key={year} className="overflow-hidden">
          <button
            onClick={() => setExpandedYear(expandedYear === year ? null : year)}
            className="w-full"
          >
            <CardHeader className="cursor-pointer hover:bg-accent/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-base font-semibold">
                    {year}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {expandedYear === year ? 'Click to collapse' : 'Click to expand'}
                  </span>
                </div>
                {expandedYear === year ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </div>
            </CardHeader>
          </button>

          {expandedYear === year && (
            <CardContent className="pt-0 pb-6">
              {reportsQuery.isLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Spinner />
                </div>
              ) : reportsQuery.data && reportsQuery.data.length > 0 ? (
                <div className="space-y-2">
                  {reportsQuery.data.map((report) => (
                    <div
                      key={report.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-4 w-4 text-blue-500" />
                        <div>
                          <p className="font-medium text-sm">{report.fileName}</p>
                          <p className="text-xs text-muted-foreground">
                            {report.testType} Test
                          </p>
                        </div>
                      </div>
                      <DownloadButton report={report} labId={labId} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-sm text-muted-foreground py-4">
                  No reports available for {year}
                </p>
              )}
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}
