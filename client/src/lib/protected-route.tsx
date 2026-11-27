import { useAuth } from "@/hooks/use-auth";
import { Redirect, Route } from "wouter";
import { FuturisticLoader3D } from "@/components/FuturisticLoader3D";

export function ProtectedRoute({
  path,
  component: Component,
}: {
  path: string;
  component: React.ComponentType<any>;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Route path={path}>
        <FuturisticLoader3D label="جاري التحقق من الجلسة..." />
      </Route>
    );
  }

  if (!user) {
    return (
      <Route path={path}>
        <Redirect to="/auth" />
      </Route>
    );
  }

  return <Route path={path} component={Component} />;
}
