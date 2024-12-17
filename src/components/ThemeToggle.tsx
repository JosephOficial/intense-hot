import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme/theme-provider";
import { useEffect } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    // Recupera o tema salvo do localStorage ao carregar
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    
    // Adiciona uma classe de animação temporária
    document.documentElement.classList.add("animate-theme-fade");
    
    // Alterna a classe dark
    document.documentElement.classList.toggle("dark", newTheme === "dark");
    
    // Remove a classe de animação após a transição
    setTimeout(() => {
      document.documentElement.classList.remove("animate-theme-fade");
    }, 300);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="rounded-full transition-colors duration-200 hover:bg-accent"
      aria-label={`Alternar para tema ${theme === 'light' ? 'escuro' : 'claro'}`}
    >
      {theme === "light" ? (
        <Moon className="h-5 w-5 transition-transform duration-200 hover:rotate-12" />
      ) : (
        <Sun className="h-5 w-5 transition-transform duration-200 hover:rotate-90" />
      )}
      <span className="sr-only">Alternar tema</span>
    </Button>
  );
}