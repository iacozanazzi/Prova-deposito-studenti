import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";

interface DateStepProps {
  selectedDate: Date | undefined;
  onSelectDate: (date: Date | undefined) => void;
}

const DateStep = ({ selectedDate, onSelectDate }: DateStepProps) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <div className="p-6 border-2 border-gray-200 rounded-2xl bg-white shadow-sm">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={onSelectDate}
            disabled={(date) => { 
              const today = new Date(); 
              today.setHours(0, 0, 0, 0); 
              return date < today; 
            }}
            initialFocus
            className="pointer-events-auto"
          />
          {selectedDate && (
            <div className="mt-4 p-3 bg-brand-blue-50 rounded-lg text-center">
              <div className="flex items-center justify-center gap-2 text-brand-blue-700">
                <CalendarIcon className="w-4 h-4" />
                <span className="font-medium">{format(selectedDate, 'PPP')}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DateStep;
