"use client";

import { useState } from "react";
import { runOverdueBikeDetection } from "../actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Zap } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type OverdueResult = {
    overdueBikes: string[];
    reasoning: string;
} | null;

export function OverdueBikesDetector() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OverdueResult>(null);

  const handleDetection = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const detectionResult = await runOverdueBikeDetection();
      setResult(detectionResult);
    } catch (e) {
      setError("An error occurred while analyzing rental data.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Overdue Bike Detection</CardTitle>
        <CardDescription>Use AI to analyze rental data and identify potentially overdue e-bikes.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleDetection} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
             <>
              <Zap className="mr-2 h-4 w-4" />
              Run AI Detection
            </>
          )}
        </Button>
        
        {error && (
            <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        {result && (
             <Alert>
                <Zap className="h-4 w-4" />
                <AlertTitle>AI Analysis Complete</AlertTitle>
                <AlertDescription className="space-y-4">
                    <div>
                        <h4 className="font-semibold mt-4">Identified Overdue Bikes:</h4>
                        {result.overdueBikes.length > 0 ? (
                        <ul className="list-disc pl-5">
                            {result.overdueBikes.map(bikeId => (
                                <li key={bikeId}><code>{bikeId}</code></li>
                            ))}
                        </ul>
                        ) : <p>No overdue bikes found.</p>}
                    </div>
                    <div>
                        <h4 className="font-semibold">Reasoning:</h4>
                        <p className="text-sm text-muted-foreground">{result.reasoning}</p>
                    </div>
                </AlertDescription>
            </Alert>
        )}
      </CardContent>
    </Card>
  );
}
