import { SignedIn, UserButton } from "@clerk/nextjs"

export default function Navbar() {
  return (
    <div className="absolute top-0 left-0 right-0 w-full min-h-16 bg-gray-800 text-white flex justify-between items-center px-4">
      <h1 className="text-lg font-bold">Navbar</h1>
      <SignedIn>
        <UserButton />
      </SignedIn>
    </div>
  )
}
