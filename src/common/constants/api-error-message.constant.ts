
export const API_ERROR_MESSAGE = {
  auth: {
    alreadyExist: (field: 'Email' | 'Mobile') => {
      return `${field} already exists`;
    },
    invalidCredentials: 'Invalid Credentials',
    invalidRefreshToken: 'Invalid Refresh Token',
    invalidToken: 'Invalid Token',
    emailAlreadyVerified: 'Email already verified',
    tokenExpired: 'Token Expired',
    emailNotVerified: 'Email is Not verified yet',
  },

  todo: {
    titleOrDescription: 'At least one of title or description must be provided',
    newTitle: 'New Title Must be Different from old Title',
    newDescription: 'New Description Must be Different from old Description',
  },

  common: {
    notFound: (resource: string) => `${resource} not found`,
    alreadyExist: (resource: string) => `${resource} Already Exist`,
  },
};