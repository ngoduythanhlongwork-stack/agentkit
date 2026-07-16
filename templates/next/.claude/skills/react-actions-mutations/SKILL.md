---
name: react-actions-mutations
description: Use when writing mutations in Next.js — implement Server Actions with validation and revalidation.
---
# Server Actions & mutations
Define actions in `app/**/actions.ts` with `"use server"`. Validate input with Zod at the action boundary. Call `revalidatePath`/`revalidateTag` after writes. Return typed results; surface errors to the client via `useActionState`. Never trust client input; never expose secrets.
