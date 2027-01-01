import { object, ref, string } from 'yup'

export function createAuthSchema(t, signup) {
  const required = t('validation.required')
  const username = string().trim().required(required)
  const password = string().required(required).matches(/\S/, required)

  if (!signup) return object({ username, password })

  const length = t('validation.length')
  return object({
    username: username.min(3, length).max(20, length),
    password: password.min(6, t('validation.passwordLength')),
    confirmPassword: string().required(required).oneOf([ref('password')], t('validation.mismatch')),
  })
}
