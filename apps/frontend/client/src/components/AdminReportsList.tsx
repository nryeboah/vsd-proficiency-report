import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Trash2, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/ui/spinner';

const TEST_TYPE_LABELS: Record<string, string> = {
  "Tuberculosis - Auramine O stain": "TB - Auramine O",
  "Tuberculosis - Ziehl Neelsen stain": "TB - Ziehl Neelsen",
  "Hemagglutination Test": "Hemagglutination",
  "Hemagglutination Inhibition Test": "HAI",
  "Bacteria Identification": "Bacteria ID",
  "Brucellosis Test": "Brucellosis"
};

export function AdminReportsList() {
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: allReports, isLoading, refetch } = trpc.admin.getAllReports.useQuery();
  const deleteReportMutation = trpc.admin.deleteReport.useMutation();
  const { data: labs } = trpc.admin.getAllLabs.useQuery();

  const handleDeleteReport = async (reportId: number) => {
    setIsDeleting(true);
    try {
      await deleteReportMutation.mutateAsync({ reportId });
      toast.success('Report deleted successfully');
      setDeleteConfirm(null);
      refetch();
    } catch (error) {
      toast.error('Failed to delete report');
      console.error('Delete error:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getLabName = (labId: number) => {
    return labs?.find(l => l.id === labId)?.name || `Lab ${labId}`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6 flex items-center justify-center">
          <Spinner />
        </CardContent>
      </Card>
    );
  }

  const reports = allReports || [];

  if (reports.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">No reports uploaded yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Uploaded Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Laboratory</TableHead>
                  <TableHead>Test Type</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>File Name</TableHead>
                  <TableHead>Uploaded</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">{getLabName(report.laboratoryId)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {TEST_TYPE_LABELS[report.testType] || report.testType}
                      </Badge>
                    </TableCell>
                    <TableCell>{report.year}</TableCell>
                    <TableCell className="max-w-xs truncate">{report.fileName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(report.uploadedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => setDeleteConfirm(report.id)}
                        disabled={isDeleting}
                      >
                        {isDeleting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={deleteConfirm !== null} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Delete Report
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this report? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm && handleDeleteReport(deleteConfirm)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
