import { Badge } from "@/components/ui/badge";
import { Package, Plus, Minus } from "lucide-react";

interface PackageType {
  id: string;
  name: string;
  dimensions: string;
  description_en: string;
  description_it: string;
  price: number;
  popular?: boolean;
}

interface BoxesStepProps {
  packages: PackageType[];
  quantities: Record<string, number>;
  onUpdateQuantity: (packageId: string, change: number) => void;
  getTotalSelectedQuantity: () => number;
  getPreviewImage: () => string;
  packageImages: Record<string, string>;
  language: string;
}

const BoxesStep = ({ 
  packages, 
  quantities, 
  onUpdateQuantity, 
  getTotalSelectedQuantity,
  getPreviewImage,
  packageImages,
  language 
}: BoxesStepProps) => {
  return (
    <div className="space-y-1">
      {/* Hero Preview Image */}
      <div className="relative mx-auto w-full max-w-xs sm:max-w-sm">
        <div className="aspect-video rounded-3xl bg-gradient-to-br from-brand-blue-50 via-white to-brand-orange-50 flex items-center justify-center overflow-hidden shadow-[inset_0_2px_20px_rgba(0,0,0,0.06)] border border-gray-100">
          {getTotalSelectedQuantity() > 0 ? (
            <img
              key={getPreviewImage()}
              src={getPreviewImage()}
              alt="Selected luggage"
              className="w-3/4 h-3/4 object-contain drop-shadow-xl luggage-fade-in"
            />
          ) : (
            <div className="text-center px-8">
              <Package className="w-14 h-14 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-400 text-sm font-medium">
                {language === 'en' ? 'Select your boxes below' : 'Seleziona le tue scatole qui sotto'}
              </p>
            </div>
          )}
        </div>
        {getTotalSelectedQuantity() > 0 && (
          <div className="absolute -top-2 -right-2">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-brand-blue text-white text-xs font-semibold shadow-lg shadow-brand-blue/30">
              <Package className="w-3.5 h-3.5" />
              {getTotalSelectedQuantity()} {getTotalSelectedQuantity() === 1 ? (language === 'en' ? 'box' : 'scatola') : (language === 'en' ? 'boxes' : 'scatole')}
            </span>
          </div>
        )}
      </div>

      {/* Three Box Cards */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5 pt-4">
        {packages.map(pkg => {
          const qty = quantities[pkg.id] || 0;
          const isSelected = qty > 0;
          return (
            <div
              key={pkg.id}
              className={`relative rounded-2xl border-2 p-3 sm:p-5 transition-all duration-300 cursor-pointer flex flex-col items-center
                ${isSelected
                  ? 'border-brand-blue bg-white shadow-lg shadow-brand-blue/10 scale-[1.03]'
                  : 'border-gray-200 bg-white hover:border-brand-blue/40 hover:shadow-md'
                }`}
              onClick={() => { if (qty === 0) onUpdateQuantity(pkg.id, 1); }}
            >
              {pkg.popular && (
                <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-brand-orange text-white border-0 shadow-sm text-[10px] sm:text-xs px-2 sm:px-3 whitespace-nowrap">
                  {language === 'en' ? 'Popular' : 'Popolare'}
                </Badge>
              )}
              <div className="flex justify-center mb-3 sm:mb-4 pt-2">
                <img
                  src={packageImages[pkg.id]}
                  alt={pkg.name}
                  className={`h-20 sm:h-28 object-contain drop-shadow-md transition-transform duration-300 ${isSelected ? 'scale-110' : ''}`}
                />
              </div>
              <div className="text-center mb-2 sm:mb-3">
                <h3 className="font-bold text-sm sm:text-lg text-gray-900">{pkg.name}</h3>
                <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5">{pkg.dimensions}</p>
                <p className="text-[10px] sm:text-xs text-gray-500 mt-1 hidden sm:block">
                  {language === 'en' ? pkg.description_en : pkg.description_it}
                </p>
              </div>
              <div className="text-center mb-3 sm:mb-4">
                <span className="text-xl sm:text-2xl font-bold text-brand-blue">{pkg.price}€</span>
                <span className="text-[10px] sm:text-xs text-gray-400 block">{language === 'en' ? 'base' : 'base'}</span>
              </div>
              <div className="flex items-center justify-center gap-2 sm:gap-3 mt-auto">
                <button
                  onClick={(e) => { e.stopPropagation(); onUpdateQuantity(pkg.id, -1); }}
                  disabled={qty === 0}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all duration-200
                    ${qty > 0
                      ? 'bg-brand-blue/10 text-brand-blue hover:bg-brand-blue/20'
                      : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                    }`}
                >
                  <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <span className={`w-6 sm:w-8 text-center text-lg sm:text-xl font-bold transition-all duration-200 ${qty > 0 ? 'text-brand-blue' : 'text-gray-300'}`}>
                  {qty}
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); onUpdateQuantity(pkg.id, 1); }}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-brand-blue text-white flex items-center justify-center hover:bg-brand-blue-700 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BoxesStep;
