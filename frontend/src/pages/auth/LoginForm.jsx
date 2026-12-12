import { Link } from "react-router-dom";
import Reveal from "../../components/common/Reveal";
import Button from "../../components/common/Button";
import FormField from "./FormField";

export default function LoginForm() {
    const handleSubmit = (e) => {
        e.preventDefault();
        // TODO (API step): call login, save user in AuthContext, then navigate("/")
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Reveal>
                <h1 className="font-display text-[28px] font-semibold leading-9 tracking-[-0.25px] text-ink lg:text-4xl lg:leading-[44px]">
                    Welcome back
                </h1>
                <p className="text-sm leading-[22px] text-muted">
                    <span className="lg:hidden">Log in to manage your rentals.</span>
                    <span className="hidden lg:inline">Log in to manage your active rentals and deliveries.</span>
                </p>
            </Reveal>

            <Reveal delay={80}>
                <FormField label="Email" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
            </Reveal>

            <Reveal delay={160}>
                <FormField label="Password" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" />
            </Reveal>

            <Reveal delay={240} className="pt-2">
                <Button type="submit">Log in</Button>
            </Reveal>

            <Reveal delay={320}>
                <p className="text-center text-sm leading-[22px] text-muted">
                    <span className="lg:hidden">New here? </span>
                    <span className="hidden lg:inline">New to RentEase? </span>
                    <Link to="/register" className="font-medium text-primary underline-offset-2 hover:underline">
                        <span className="lg:hidden">Create account</span>
                        <span className="hidden lg:inline">Create an account</span>
                    </Link>
                </p>
            </Reveal>
        </form>
    );
}