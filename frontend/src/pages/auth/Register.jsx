import AuthShell from "../../pages/auth/AuthShell";
import RegisterForm from "../../pages/auth/RegisterForm";

export default function Register() {
  return (
    <AuthShell mode="register">
      <RegisterForm />
    </AuthShell>
  );
}