"use client"

import { useForm } from "react-hook-form"
import { Button } from "./ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form"
import { Input } from "./ui/input"
import z from "zod"
import { signInSchema } from "@/utils/schemas"
import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useSignIn } from "@clerk/nextjs"
import type { OAuthStrategy } from "@clerk/types"

export default function SignInForm() {
  const { signIn, isLoaded, setActive } = useSignIn()
  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: z.infer<typeof signInSchema>) {
    const { success, data: safeValues } = signInSchema.safeParse(values)

    if (!success) {
      console.error("Form Validation Failed")
      throw new Error("Form Validation Failed")
    }

    if (!isLoaded) return

    try {
      const signInAttempt = await signIn.create({
        identifier: safeValues.email,
        password: safeValues.password,
      })
      if (signInAttempt.status === "complete") {
        await setActive({
          session: signInAttempt.createdSessionId,
          // navigate: async ({ session }) => {
          //   if (session?.currentTask) {
          //     // Check for tasks and navigate to custom UI to help users resolve them
          //     // See https://clerk.com/docs/custom-flows/overview#session-tasks
          //     console.log(session?.currentTask)
          //     return
          //   }

          //   router.push("/")
          // },
        })
      } else {
        // If the status is not complete, check why. User may need to
        // complete further steps.
        console.error(JSON.stringify(signInAttempt, null, 2))
      }
    } catch (error) {
      console.error("Sign In Failed", error)
      throw new Error("Sign In Failed")
    }
  }

  async function handleSignInWithGoogle(strategy: OAuthStrategy) {
    if (!isLoaded) return

    try {
      await signIn.authenticateWithRedirect({
        strategy,
        redirectUrl: "/sign-in/sso-callback",
        redirectUrlComplete: "/",
      })
    } catch (error) {
      console.error("Sign In with Google Failed", error)
      throw new Error("Sign In with Google Failed")
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Login to your account</CardTitle>
        <CardDescription>
          Enter your email and password below to login to your account
        </CardDescription>
        <div>
          Don&apos;t have an account?{" "}
          <Button variant={"link"} className="p-0" asChild>
            <Link href={"/sign-up"}>Sign Up</Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Enter your password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">
              Submit
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button
          onClick={() => handleSignInWithGoogle("oauth_google")}
          variant="outline"
          className="w-full"
        >
          Login with Google
        </Button>
      </CardFooter>
    </Card>
  )
}
