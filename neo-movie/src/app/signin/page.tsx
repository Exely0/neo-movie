import { AuthForm } from "../_components/AuthClient";
import ConstellationCanvas from "../_components/ConstellationCanvas";

export default function SignInPage() {
  return (
    <>
      <div className="absolute inset-0">
        <ConstellationCanvas

        />
      </div>
      <AuthForm type="signin" />;
    </>
  );
}
