import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";

interface Location {
  id: string;
  name: string;
  extra: number;
}

interface LocationStepProps {
  locations: Location[];
  selectedLocation: string;
  onSelectLocation: (locationId: string) => void;
}

const LocationStep = ({ locations, selectedLocation, onSelectLocation }: LocationStepProps) => {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {locations.map(location => (
          <Card 
            key={location.id} 
            className={`cursor-pointer border-2 transition-all duration-200 ${
              selectedLocation === location.id 
                ? 'border-brand-blue bg-brand-blue-50' 
                : 'border-gray-200 hover:border-brand-blue-300'
            }`} 
            onClick={() => onSelectLocation(location.id)}
          >
            <CardHeader>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-brand-blue" />
                  <CardTitle className="text-base">{location.name}</CardTitle>
                </div>
                {location.extra > 0 && <Badge variant="outline">+{location.extra}€</Badge>}
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default LocationStep;
