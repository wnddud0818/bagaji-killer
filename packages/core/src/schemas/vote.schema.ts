import { z } from 'zod'

export const VoteKind = {
  TRUST: 'TRUST',
  DISTRUST: 'DISTRUST',
  DUPLICATE: 'DUPLICATE',
} as const

export type VoteKind = (typeof VoteKind)[keyof typeof VoteKind]

export const CreateVoteSchema = z.object({
  reportId: z.string().cuid(),
  kind: z.nativeEnum(VoteKind),
})

export type CreateVoteInput = z.infer<typeof CreateVoteSchema>
