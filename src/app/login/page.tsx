import LoginForm from "@/components/LoginForm";

interface LoginPageProps {
  searchParams?: { next?: string };
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  const rawNext = searchParams?.next || "/";
  const safeNext = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  return <LoginForm nextPath={safeNext} />;
}
