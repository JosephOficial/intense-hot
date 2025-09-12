import { Header } from "@/components/Header";
import { RegisterForm } from "@/components/RegisterForm";

export default function Register() {
  return (
    <div className="min-h-screen bg-dark pb-16 pt-20">
      <Header title="Registro" />
      <div className="container max-w-md">
        <RegisterForm />
      </div>
    </div>
  );
}