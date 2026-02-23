import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

interface Duration {
  id: string;
  label: string;
  multiplier: number;
  discount: string | null;
}

interface DurationStepProps {
  durations: Duration[];
  selectedDuration: string;
  onSelectDuration: (durationId: string) => void;
  getPriceForDuration: (durationId: string) => number;
}

const DurationStep = ({ durations, selectedDuration, onSelectDuration, getPriceForDuration }: DurationStepProps) => {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {durations.map(duration => (
          <Card 
            key={duration.id} 
            className={`cursor-pointer border-2 transition-all duration-200 ${
              selectedDuration === duration.id 
                ? 'border-brand-blue bg-brand-blue-50' 
                : 'border-gray-200 hover:border-brand-blue-300'
            }`} 
            onClick={() => onSelectDuration(duration.id)}
          >
            <CardHeader>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-brand-blue" />
                  <CardTitle className="text-base">{duration.label}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  {duration.discount && (
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                      {duration.discount}
                    </Badge>
                  )}
                  <span className="font-bold text-xl">€{getPriceForDuration(duration.id)}</span>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default DurationStep;
