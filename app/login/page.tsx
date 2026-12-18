import { LoginForm } from "@/components/login-form";
export default function LoginPage({ searchParams }: { searchParams: { role?: string } }) {
  const role = searchParams.role === "business" || searchParams.role === "admin" ? searchParams.role : "customer";
  return <LoginForm role={role} />;
}