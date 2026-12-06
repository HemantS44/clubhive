import { createContext, useContext } from 'react'

// Dashboard sets this to "<current page>:<refresh count>". It changes when you open a
// different page or press Refresh, and every useApi hook below it then reloads once.
export const RefreshContext = createContext('')

export const useRefreshTick = () => useContext(RefreshContext)
