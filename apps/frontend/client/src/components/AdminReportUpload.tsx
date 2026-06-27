import { useState, useRef } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Upload, Loader2, File } from 'lucide-react';

interface AdminReportUploadProps {
  onUploadSuccess?: () => void;
}

export function AdminReportUpload({ onUploadSuccess }: AdminReportUploadProps) {
  const [selectedLab, setSelectedLab] = useState<string>('');
  const [selectedTestType, setSelectedTestType] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const labsQuery = trpc.admin.getAllLabs.useQuery();
  const uploadMutation = trpc.admin.uploadReport.useMutation();

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error('Please select a PDF file');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedLab || !selectedTestType || !selectedYear || !selectedFile) {
      toast.error('Please fill in all fields and select a file');
      return;
    }

    setIsUploading(true);
    try {
      // Read file as base64
      const reader = new FileReader();
      const fileContent = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          // Extract base64 part after the comma
          const base64 = result.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(selectedFile);
      });

      // Upload report via tRPC (handles S3 upload and database storage)
      await uploadMutation.mutateAsync({
        labId: parseInt(selectedLab),
        testType: selectedTestType as any,
        year: parseInt(selectedYear),
        fileName: selectedFile.name,
        fileContent,
      });

      toast.success('Report uploaded successfully');
      setSelectedFile(null);
      setSelectedTestType('');
      setSelectedLab('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      onUploadSuccess?.();
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to upload report';
      toast.error(errorMessage);
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const labs = labsQuery.data || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Proficiency Report</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="lab">Laboratory</Label>
            <Select value={selectedLab} onValueChange={setSelectedLab}>
              <SelectTrigger id="lab">
                <SelectValue placeholder="Select a laboratory" />
              </SelectTrigger>
              <SelectContent>
                {labs.map((lab) => (
                  <SelectItem key={lab.id} value={lab.id.toString()}>
                    {lab.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="test-type">Test Type</Label>
            <Select value={selectedTestType} onValueChange={setSelectedTestType}>
              <SelectTrigger id="test-type">
                <SelectValue placeholder="Select test type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tuberculosis - Auramine O stain">Tuberculosis - Auramine O stain</SelectItem>
                <SelectItem value="Tuberculosis - Ziehl Neelsen stain">Tuberculosis - Ziehl Neelsen stain</SelectItem>
                <SelectItem value="Hemagglutination Test">Hemagglutination Test</SelectItem>
                <SelectItem value="Hemagglutination Inhibition Test">Hemagglutination Inhibition Test</SelectItem>
                <SelectItem value="Bacteria Identification">Bacteria Identification</SelectItem>
                <SelectItem value="Brucellosis Test">Brucellosis Test</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="year">Year</Label>
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger id="year">
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="file-input">PDF File</Label>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                id="file-input"
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full gap-2"
              >
                <File className="h-4 w-4" />
                {selectedFile ? selectedFile.name : 'Choose PDF File'}
              </Button>
            </div>
          </div>
        </div>

        <Button
          onClick={handleUpload}
          disabled={isUploading || !selectedLab || !selectedTestType || !selectedFile}
          className="w-full gap-2"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              Upload Report
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
