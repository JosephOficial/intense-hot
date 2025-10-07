import { z } from "zod";
import { FormControl, FormField, FormItem, FormLabel } from "../ui/form";
import { Input } from "../ui/input";

export const formSchema = z.object({
  fullName: z.string().min(1, "Nome é obrigatório"),
  age: z.string().min(1, "Idade é obrigatória"),
  city: z.string().min(1, "Cidade é obrigatória"),
  state: z.string().min(1, "Estado é obrigatório"),
  isCouple: z.boolean().default(false),
  partnerName: z.string().optional(),
  partnerAge: z.string().optional(),
});

export type FormSchemaType = z.infer<typeof formSchema>;

export const PersonalInfoFields = ({ form, isCouple }) => {
  return (
    <div className="space-y-4">
      {/* Main User Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel className="text-sm font-medium flex items-center gap-2">
                <span>👤</span> Nome Completo *
              </FormLabel>
              <FormControl>
                <Input 
                  placeholder="Digite seu nome completo" 
                  {...field} 
                  className="h-11 bg-dark/50 border-border/50 focus:border-primary transition-colors"
                />
              </FormControl>
              {form.formState.errors.fullName && (
                <p className="text-destructive text-xs flex items-center gap-1">
                  <span>⚠️</span>
                  {form.formState.errors.fullName.message}
                </p>
              )}
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="age"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium flex items-center gap-2">
                <span>🎂</span> Idade *
              </FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  placeholder="Sua idade" 
                  {...field} 
                  className="h-11 bg-dark/50 border-border/50 focus:border-primary transition-colors"
                />
              </FormControl>
              {form.formState.errors.age && (
                <p className="text-destructive text-xs flex items-center gap-1">
                  <span>⚠️</span>
                  {form.formState.errors.age.message}
                </p>
              )}
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="city"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium flex items-center gap-2">
                <span>🏙️</span> Cidade *
              </FormLabel>
              <FormControl>
                <Input 
                  placeholder="Sua cidade" 
                  {...field} 
                  className="h-11 bg-dark/50 border-border/50 focus:border-primary transition-colors"
                />
              </FormControl>
              {form.formState.errors.city && (
                <p className="text-destructive text-xs flex items-center gap-1">
                  <span>⚠️</span>
                  {form.formState.errors.city.message}
                </p>
              )}
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="state"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium flex items-center gap-2">
                <span>📍</span> Estado *
              </FormLabel>
              <FormControl>
                <Input 
                  placeholder="Seu estado" 
                  {...field} 
                  className="h-11 bg-dark/50 border-border/50 focus:border-primary transition-colors"
                />
              </FormControl>
              {form.formState.errors.state && (
                <p className="text-destructive text-xs flex items-center gap-1">
                  <span>⚠️</span>
                  {form.formState.errors.state.message}
                </p>
              )}
            </FormItem>
          )}
        />
      </div>

      {/* Partner Fields */}
      {isCouple && (
        <div className="mt-6 pt-6 border-t border-border/50">
          <h4 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
            <span>💕</span> Informações do Parceiro(a)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="partnerName"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel className="text-sm font-medium flex items-center gap-2">
                    <span>👤</span> Nome do Parceiro(a)
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Nome completo do parceiro(a)" 
                      {...field} 
                      className="h-11 bg-dark/50 border-border/50 focus:border-primary transition-colors"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="partnerAge"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium flex items-center gap-2">
                    <span>🎂</span> Idade do Parceiro(a)
                  </FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="Idade" 
                      {...field} 
                      className="h-11 bg-dark/50 border-border/50 focus:border-primary transition-colors"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>
      )}
    </div>
  );
};
