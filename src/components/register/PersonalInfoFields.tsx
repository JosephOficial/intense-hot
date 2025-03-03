import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import * as z from "zod";

export const formSchema = z.object({
  fullName: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  age: z.string().refine((val) => {
    const age = parseInt(val);
    return age >= 18 && age <= 100;
  }, "Idade deve ser entre 18 e 100 anos"),
  city: z.string().min(2, "Cidade é obrigatória"),
  state: z.string().min(2, "Estado é obrigatório"),
  isCouple: z.boolean().default(false),
  partnerName: z.string().optional(),
});

export type FormValues = z.infer<typeof formSchema>;

interface PersonalInfoFieldsProps {
  form: UseFormReturn<FormValues>;
  isCouple: boolean;
}

export function PersonalInfoFields({ form, isCouple }: PersonalInfoFieldsProps) {
  return (
    <>
      <FormField
        control={form.control}
        name="fullName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nome Completo</FormLabel>
            <FormControl>
              <Input placeholder="Seu nome completo" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="age"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Idade</FormLabel>
            <FormControl>
              <Input type="number" placeholder="Sua idade" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {isCouple && (
        <FormField
          control={form.control}
          name="partnerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do(a) Parceiro(a)</FormLabel>
              <FormControl>
                <Input placeholder="Nome do(a) parceiro(a)" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="city"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cidade</FormLabel>
              <FormControl>
                <Input placeholder="Sua cidade" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="state"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Estado</FormLabel>
              <FormControl>
                <Input placeholder="Seu estado" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
}
