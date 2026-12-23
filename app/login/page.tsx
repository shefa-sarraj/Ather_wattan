import type { Metadata } from "next";
import { LoginForm } from "@/components/account/LoginForm";

export const metadata: Metadata = { title: "دخول" };

export default function LoginPage() {
  return <LoginForm />;
}
