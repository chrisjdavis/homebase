import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

/**
 * Displays code health metrics (placeholder values for now).
 */
export const CodeHealthCard = () => {
  // Placeholder values
  const lintErrors = 0;
  const testCoverage = 92;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Code Health</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-2 text-base font-semibold">
          Lint Errors: <span className={lintErrors > 0 ? 'text-destructive' : 'text-green-600'}>{lintErrors}</span>
        </div>
        <div className="text-base font-semibold">
          Test Coverage: <span className={testCoverage < 80 ? 'text-destructive' : 'text-green-600'}>{testCoverage}%</span>
        </div>
      </CardContent>
    </Card>
  );
}; 