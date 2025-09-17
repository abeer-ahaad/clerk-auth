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
import { signUpSchema } from "@/utils/schemas"
import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useSignUp } from "@clerk/nextjs"
import { useState } from "react"
import type { OAuthStrategy } from "@clerk/types"

export default function SignUpForm() {
  const { signUp, isLoaded, setActive } = useSignUp()
  const [verify, setVerify] = useState(false)
  const [code, setCode] = useState("")
  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: z.infer<typeof signUpSchema>) {
    const { success, data: safeValues } = signUpSchema.safeParse(values)

    if (!success) {
      console.error("Form Validation Failed")
      throw new Error("Form Validation Failed")
    }

    if (!isLoaded) return

    let firstName = "",
      lastName = ""
    if (safeValues.name.includes(" ")) {
      const nameParts = safeValues.name.split(" ")
      firstName = nameParts[0]
      lastName = nameParts.slice(1).join(" ")
    } else {
      firstName = safeValues.name
    }

    try {
      // Call your sign-up API or function here
      await signUp?.create({
        emailAddress: safeValues.email,
        password: safeValues.password,
        firstName,
        ...(lastName && { lastName }),
      })

      await signUp.prepareEmailAddressVerification({
        strategy: "email_code",
      })

      setVerify(true)
    } catch (error) {
      console.error("Sign Up Failed", error)
      throw new Error("Sign Up Failed")
    }
  }

  async function handleVerification(e: React.FormEvent) {
    e.preventDefault()
    if (!isLoaded) return

    try {
      const attemptVerify = await signUp.attemptEmailAddressVerification({
        code: code.trim() as string,
      })

      if (attemptVerify.status === "complete") {
        await setActive({ session: attemptVerify.createdSessionId })
      }
    } catch (error) {
      console.error("Email Verification Failed", error)
      throw new Error("Email Verification Failed")
    }
  }

  async function handleSignUpWithGoogle(strategy: OAuthStrategy) {
    if (!isLoaded) return

    try {
      await signUp.authenticateWithRedirect({
        strategy,
        redirectUrl: "/sign-up/sso-callback",
        redirectUrlComplete: "/",
      })
    } catch (error) {
      console.error("Sign Up with Google Failed", error)
      throw new Error("Sign Up with Google Failed")
    }
  }

  return (
    <>
      {verify ? (
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Verify your email</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerification} className="space-y-4">
              <Input
                placeholder="Enter your email"
                onChange={(e) => setCode(e.target.value)}
              />
              <Button type="submit">Verify</Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Create your account</CardTitle>
            <CardDescription>
              Enter your credentials below to create your account
            </CardDescription>
            <div>
              Already have an account?{" "}
              <Button variant={"link"} className="p-0" asChild>
                <Link href={"/sign-in"}>Sign In</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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
              onClick={() => handleSignUpWithGoogle("oauth_google")}
              variant="outline"
              className="w-full"
            >
              Sign Up with Google
            </Button>
          </CardFooter>
        </Card>
      )}
    </>
  )
}
