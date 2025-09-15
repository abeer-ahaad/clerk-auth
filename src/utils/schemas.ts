import z from "zod"

export const signUpSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string().min(3),
})

export const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(3),
})
