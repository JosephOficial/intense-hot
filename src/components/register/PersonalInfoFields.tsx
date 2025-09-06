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

interface PersonalInfoFieldsProps {
  form: any;
  isCouple: boolean;
}

export const PersonalInfoFields = ({ form, isCouple }: PersonalInfoFieldsProps) => {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="fullName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nome Completo</FormLabel>
            <FormControl>
              <Input placeholder="Seu nome completo" {...field} />
            </FormControl>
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
          </FormItem>
        )}
      />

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
            </FormItem>
          )}
        />
      </div>

      {isCouple && (
        <>
          <FormField
            control={form.control}
            name="partnerName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome do Parceiro(a)</FormLabel>
                <FormControl>
                  <Input placeholder="Nome do seu parceiro(a)" {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="partnerAge"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Idade do Parceiro(a)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="Idade do seu parceiro(a)" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
        </>
      )}
    </div>
  );
};
