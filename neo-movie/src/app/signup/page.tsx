import { AuthForm } from "../_components/AuthClient";
import ConstellationCanvas from "../_components/ConstellationCanvas";

export default function SignUpPage() {
  return (
    <>
      <div className="absolute inset-0">
        <ConstellationCanvas
        />
      </div>
      <AuthForm type="signup" />
    </>
  );
}
