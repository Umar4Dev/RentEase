import { Link } from "react-router-dom";
import Reveal from "../../components/common/Reveal";
import Button from "../../components/common/Button";
import FormField from "./FormField";


export default function RegisterForm() {
  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO (API step): call register, then send the user to /login or /
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Reveal>
        <h1 className="font-display text-[28px] font-semibold leading-9 tracking-[-0.25px] text-ink lg:text-4xl lg:leading-[44px]">
          Create your account
        </h1>
        <p className="text-sm leading-[22px] text-muted">
          Rent furniture and appliances in a few clicks.
        </p>
      </Reveal>

      <Reveal delay={60}>
        <FormField label="Full name" name="name" type="text" placeholder="Ananya Sharma" autoComplete="name" />
      </Reveal>
      <Reveal delay={120}>
        <FormField label="Email" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
      </Reveal>
      <Reveal delay={180}>
        <FormField label="Mobile number" name="phone" type="tel" placeholder="98765 43210" autoComplete="tel" />
      </Reveal>
      <Reveal delay={240}>
        <FormField label="Password" name="password" type="password" placeholder="Create a password" autoComplete="new-password" />
      </Reveal>

      <Reveal delay={300} className="pt-2">
        <Button type="submit">Create account</Button>
      </Reveal>

      <Reveal delay={360}>
        <p className="text-center text-sm leading-[22px] text-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary underline-offset-2 hover:underline">
            Log in
          </Link>
        </p>
      </Reveal>
    </form>
  );
}