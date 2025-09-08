import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ThemeToggle } from "./ThemeToggle";
import { memo, useCallback } from "react";

export const Header = memo(function Header({ title }: { title: string }) {
  const navigate = useNavigate();

  const handleBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-gray-800 bg-dark p-4 dark:bg-dark">
      <div className="mx-auto flex max-w-md items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={handleBack}
            className="mr-4 rounded-full p-1 hover:bg-gray-800"
          >
            <ArrowLeft className="h-6 w-6 text-gray-400" />
          </button>
          <h1 className="text-lg font-semibold text-white">{title}</h1>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
});