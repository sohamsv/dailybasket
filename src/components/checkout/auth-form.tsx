"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { logIn, signUp } from "@/actions/auth";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MESSAGES, type FormState } from "@/lib/errors";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next: string }) {
  const isSignUp = mode === "signup";
  const [state, action, pending] = useActionState<FormState, FormData>(isSignUp ? signUp : logIn, {});
  const [showPassword, setShowPassword] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus();
  }, [state]);

  const field = (name: string) => ({
    id: name,
    name,
    required: true,
    "aria-invalid": state.fieldErrors?.[name] ? true : undefined,
    "aria-describedby": state.fieldErrors?.[name] ? `${name}-error` : undefined,
  });
  const error = (name: string) =>
    state.fieldErrors?.[name] && (
      <p id={`${name}-error`} className="text-sm text-destructive">
        {state.fieldErrors[name]}
      </p>
    );

  return (
    <form
      ref={form}
      action={action}
      noValidate
      className="mx-auto flex w-full max-w-sm flex-col gap-4"
      // Submitting this way keeps what was typed when the action fails.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <h1 className="text-2xl font-bold">{isSignUp ? "Sign up" : "Log in"}</h1>
      {state.code && (
        <Alert variant="destructive" tabIndex={-1}>
          <AlertDescription>{MESSAGES[state.code]}</AlertDescription>
        </Alert>
      )}
      <input type="hidden" name="next" value={next} />
      {isSignUp && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Name</Label>
          <Input {...field("name")} autoComplete="name" />
          {error("name")}
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input {...field("email")} type="email" autoComplete="email" />
        {error("email")}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">Password</Label>
        <div className="flex gap-2">
          <Input
            {...field("password")}
            type={showPassword ? "text" : "password"}
            autoComplete={isSignUp ? "new-password" : "current-password"}
          />
          <Button type="button" variant="outline" aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? "Hide" : "Show"}
            <span className="sr-only"> password</span>
          </Button>
        </div>
        {error("password")}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Please wait..." : isSignUp ? "Sign up" : "Log in"}
      </Button>
      <p className="text-sm text-muted-foreground">
        {isSignUp ? "Already have an account? " : "New to DailyBasket? "}
        <Link
          className="font-medium text-primary underline"
          href={{ pathname: isSignUp ? "/login" : "/signup", query: next === "/" ? {} : { next } }}
        >
          {isSignUp ? "Log in" : "Sign up"}
        </Link>
      </p>
    </form>
  );
}
