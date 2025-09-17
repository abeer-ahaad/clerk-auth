import SignUpForm from "@/components/SignUpForm"
// import { SignUp } from "@clerk/nextjs"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

export default async function SignUpPage() {
  // return <SignUp />

  const { userId } = await auth()
  if (userId) {
    return redirect("/")
  }

  return <SignUpForm />
}
