import AuthShell from "../../pages/auth/AuthShell";
import LoginForm from "../../pages/auth/LoginForm";

export default function Login() {
  return (
    <AuthShell mode="login">
      <LoginForm />
    </AuthShell>
  );
}