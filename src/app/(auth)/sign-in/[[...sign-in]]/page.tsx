import SignInForm from "@/components/SignInForm"
// import { SignIn } from "@clerk/nextjs"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

export default async function SignInPage() {
  // return <SignIn />

  const { userId } = await auth()
  if (userId) {
    return redirect("/")
  }

  return <SignInForm />
}
