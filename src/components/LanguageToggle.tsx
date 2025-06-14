
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Globe } from "lucide-react";

const LanguageToggle = () => {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'it' ? 'en' : 'it');
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleLanguage}
      className="bg-white/10 hover:bg-white/20 border-white/20 text-white hover:text-white backdrop-blur-sm"
    >
      <Globe className="w-4 h-4 mr-2" />
      {language === 'it' ? 'EN' : 'IT'}
    </Button>
  );
};

export default LanguageToggle;
