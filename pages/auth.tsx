import Input from "@/components/Input";
import React, { useCallback, useState } from "react";
import axios from "axios";
import { signIn } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [variant, setVariant] = useState("login");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleVariant = useCallback(() => {
    setVariant((currentVariant) =>
      currentVariant === "login" ? "register" : "login"
    );
    setError("");
  }, []);

  const login = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await signIn("credentials", {
        email,
        password,
        callbackUrl: "/profiles",
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
        return;
      }

      window.location.href = result?.url || "/profiles";
    } catch (error) {
      console.log("Error in the login function call in auth.tsx: ", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [email, password]);

  const register = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      await axios.post("/api/register", {
        email,
        name,
        password,
      });
      await login();
    } catch (error: any) {
      console.log(error);
      setError(error?.response?.data?.error || "Something went wrong. Please try again.");
      setIsLoading(false);
    }
  }, [email, name, password, login]);

  return (
    <div className="relative min-h-screen w-full bg-[url('/images/hero_2.jpg')] bg-no-repeat bg-center bg-fixed bg-cover">
      <div className="bg-black w-full h-full lg:bg-opacity-50">
        <nav className="px-12">
        <img src="/images/logo_2.png" alt="logo" className="h-32" />
        </nav>
        <div className="flex justify-center">
          <div className="bg-black bg-opacity-70 px-16 py-16 self-center mt-2 lg:w-2/5 lg:max-w-md rounded-md w-full">
            <h2 className="text-white text-4xl mb-8 font-semibold">
              {variant == "login" ? "Sign in" : "Register"}
            </h2>
            <div className="flex flex-col gap-4">
              {variant == "register" && (
                <Input
                  label="Name"
                  onChange={(ev: any) => setName(ev.target.value)}
                  id="name"
                  value={name}
                />
              )}
              <Input
                label="Email"
                onChange={(ev: any) => setEmail(ev.target.value)}
                id="email"
                type="email"
                value={email}
              />
              <Input
                label="Password"
                onChange={(ev: any) => setPassword(ev.target.value)}
                id="password"
                type="password"
                value={password}
              />
            </div>
            {error && (
              <p className="text-red-500 text-sm mt-4">{error}</p>
            )}
            <button
              onClick={variant === "login" ? login : register}
              disabled={isLoading}
              className="bg-custom_green py-3 text-white rounded-md w-full mt-10 hover:bg-[#15595a] transition disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading
                ? "Please wait..."
                : variant == "login"
                ? "Login"
                : "Sign up"}
            </button>
            <div className="flex flex-row items-center gap-4 mt-8 justify-center">
              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: "/profiles" })}
                disabled={isLoading}
                className="
              w-full
              py-3
              bg-white
              rounded-md
              flex
              items-center
              justify-center
              gap-2
              cursor-pointer
              hover:opacity-80
              transition
              disabled:opacity-70
              disabled:cursor-not-allowed
              "
              >
                <FcGoogle size={24} />
                <span className="text-black font-medium">Sign in with Google</span>
              </button>
            </div>
            <p className="text-neutral-500 text-sm text-center mt-12">
              {variant == "login"
                ? "First time using Streamflix?"
                : "Already have an account?"}
              <span
                onClick={toggleVariant}
                className="text-white ml-1 hover: underline cursor-pointer"
              >
                {variant == "login" ? "Create an account" : "Login"}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
