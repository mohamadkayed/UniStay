import { useEffect, useState } from 'react'
import { getErrorMessage } from '../utils/getErrorMessage'
import { t } from '../utils/i18n'

// Runs a GET function from services/ and gives back { data, isLoading, error, errorStatus, refetch }.
// It runs again whenever something in `dependencies` changes (e.g. the search filters).
// Example: const { data, isLoading, error } = useFetch(() => getDorm(dormId), [dormId])
function useFetch(fetchData, dependencies = []) {
  const [reloadCount, setReloadCount] = useState(0)
  // One text key for "which request is this", so we know if the saved result is for the current request
  const requestKey = JSON.stringify([...dependencies, reloadCount])
  const [result, setResult] = useState({ requestKey: null, data: null, error: '', errorStatus: null })

  useEffect(() => {
    // If the dependencies change before the answer arrives, ignore the old answer
    let isOutdated = false

    fetchData()
      .then((data) => {
        if (!isOutdated) setResult({ requestKey, data, error: '', errorStatus: null })
      })
      .catch((error) => {
        if (!isOutdated) {
          setResult({
            requestKey,
            data: null,
            error: getErrorMessage(error, t('Something went wrong. Please try again.')),
            // e.g. 404, so a page can show "not found" instead of a general error
            errorStatus: error.response?.status || null,
          })
        }
      })

    return () => {
      isOutdated = true
    }
    // fetchData is a new function on every render, so we only re-run when the request key changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey])

  // Still loading while the result we have belongs to an older request
  const isLoading = result.requestKey !== requestKey

  return {
    // The old data stays while the new request loads, so a list does not go blank between filter changes
    data: result.data,
    isLoading,
    // An old error is hidden while we try again
    error: isLoading ? '' : result.error,
    errorStatus: isLoading ? null : result.errorStatus,
    refetch: () => setReloadCount(reloadCount + 1),
  }
}

export default useFetch
