import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const TEST_TYPES = [
  "Tuberculosis - Auramine O stain",
  "Tuberculosis - Ziehl Neelsen stain",
  "Hemagglutination Test",
  "Hemagglutination Inhibition Test",
  "Bacteria Identification",
  "Brucellosis Test",
] as const;

interface TestResultFormData {
  laboratoryId: string;
  testType: string;
  sampleId: string;
  labResult: string;
  expectedValue: string;
  marksAwarded: string;
  marksPossible: string;
}

export default function AdminTestResultEntry({ labs }: { labs: any[] }) {
  const [formData, setFormData] = useState<TestResultFormData>({
    laboratoryId: "",
    testType: "",
    sampleId: "",
    labResult: "",
    expectedValue: "",
    marksAwarded: "",
    marksPossible: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const createTestResult = trpc.admin.createTestResult.useMutation();

  const handleInputChange = (field: keyof TestResultFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const calculatePercentage = () => {
    const marks = parseFloat(formData.marksAwarded);
    const possible = parseFloat(formData.marksPossible);
    if (possible > 0) {
      return ((marks / possible) * 100).toFixed(2);
    }
    return "0";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.laboratoryId ||
      !formData.testType ||
      !formData.sampleId ||
      !formData.labResult ||
      !formData.expectedValue ||
      !formData.marksAwarded ||
      !formData.marksPossible
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const marksAwarded = parseFloat(formData.marksAwarded);
      const marksPossible = parseFloat(formData.marksPossible);

      // Validate numeric inputs
      if (!isFinite(marksAwarded) || !isFinite(marksPossible)) {
        toast.error("Marks must be valid numbers");
        setIsSubmitting(false);
        return;
      }

      if (marksAwarded < 0 || marksPossible <= 0) {
        toast.error("Marks awarded must be >= 0 and marks possible must be > 0");
        setIsSubmitting(false);
        return;
      }

      if (marksAwarded > marksPossible) {
        toast.error("Marks awarded cannot exceed marks possible");
        setIsSubmitting(false);
        return;
      }

      const percentageScore = (marksAwarded / marksPossible) * 100;

      await createTestResult.mutateAsync({
        laboratoryId: parseInt(formData.laboratoryId),
        testType: formData.testType as any,
        sampleId: formData.sampleId,
        labResult: formData.labResult,
        expectedValue: formData.expectedValue,
        marksAwarded,
        marksPossible,
        percentageScore,
        interpretation:
          marksAwarded === marksPossible
            ? "Pass"
            : marksAwarded >= marksPossible * 0.8
              ? "Pass"
              : "Fail",
      });

      toast.success("Test result added successfully");
      setFormData({
        laboratoryId: "",
        testType: "",
        sampleId: "",
        labResult: "",
        expectedValue: "",
        marksAwarded: "",
        marksPossible: "",
      });
    } catch (error) {
      toast.error("Failed to add test result");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-slate-200">
      <CardHeader>
        <CardTitle>Add Test Result</CardTitle>
        <CardDescription>Manually enter proficiency test results for laboratories</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Laboratory Selection */}
            <div className="space-y-2">
              <Label htmlFor="lab-select">Laboratory</Label>
              <Select
                value={formData.laboratoryId}
                onValueChange={(value) => handleInputChange("laboratoryId", value)}
              >
                <SelectTrigger id="lab-select">
                  <SelectValue placeholder="Select laboratory" />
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

            {/* Test Type Selection */}
            <div className="space-y-2">
              <Label htmlFor="test-type">Test Type</Label>
              <Select
                value={formData.testType}
                onValueChange={(value) => handleInputChange("testType", value)}
              >
                <SelectTrigger id="test-type">
                  <SelectValue placeholder="Select test type" />
                </SelectTrigger>
                <SelectContent>
                  {TEST_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sample ID */}
            <div className="space-y-2">
              <Label htmlFor="sample-id">Sample ID</Label>
              <Input
                id="sample-id"
                placeholder="e.g., S001"
                value={formData.sampleId}
                onChange={(e) => handleInputChange("sampleId", e.target.value)}
                className="border-slate-300"
              />
            </div>

            {/* Lab Result */}
            <div className="space-y-2">
              <Label htmlFor="lab-result">Lab Result</Label>
              <Input
                id="lab-result"
                placeholder="e.g., Positive"
                value={formData.labResult}
                onChange={(e) => handleInputChange("labResult", e.target.value)}
                className="border-slate-300"
              />
            </div>

            {/* Expected Value */}
            <div className="space-y-2">
              <Label htmlFor="expected-value">Expected Value</Label>
              <Input
                id="expected-value"
                placeholder="e.g., Positive"
                value={formData.expectedValue}
                onChange={(e) => handleInputChange("expectedValue", e.target.value)}
                className="border-slate-300"
              />
            </div>

            {/* Marks Awarded */}
            <div className="space-y-2">
              <Label htmlFor="marks-awarded">Marks Awarded</Label>
              <Input
                id="marks-awarded"
                type="number"
                placeholder="e.g., 10"
                value={formData.marksAwarded}
                onChange={(e) => handleInputChange("marksAwarded", e.target.value)}
                className="border-slate-300"
              />
            </div>

            {/* Marks Possible */}
            <div className="space-y-2">
              <Label htmlFor="marks-possible">Marks Possible</Label>
              <Input
                id="marks-possible"
                type="number"
                placeholder="e.g., 10"
                value={formData.marksPossible}
                onChange={(e) => handleInputChange("marksPossible", e.target.value)}
                className="border-slate-300"
              />
            </div>

            {/* Percentage Score (Auto-calculated) */}
            <div className="space-y-2">
              <Label htmlFor="percentage">Percentage Score</Label>
              <Input
                id="percentage"
                type="number"
                value={calculatePercentage()}
                disabled
                className="border-slate-300 bg-slate-50"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isSubmitting ? "Adding..." : "Add Test Result"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
